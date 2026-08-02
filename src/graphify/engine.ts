import { db } from '../db/client.js';
import { sessionSummaries } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { Message } from '../types/index.js';
import { registry } from '../providers/index.js';
import { routingEngine } from '../routing/engine.js';

export class GraphifyEngine {
  /**
   * Retrieve session summary from SQLite database
   */
  async retrieveSummary(sessionId: string): Promise<string | null> {
    try {
      const rows = await db
        .select()
        .from(sessionSummaries)
        .where(eq(sessionSummaries.sessionId, sessionId));
      return rows[0]?.summary || null;
    } catch (err) {
      console.error(`[Graphify] Failed to retrieve summary for session ${sessionId}:`, err);
      return null;
    }
  }

  /**
   * Inject retrieved summary into request messages payload
   */
  injectSummary(messages: Message[], summary: string): Message[] {
    const injectionText = `[Conversation Memory Context]\nHere is a summary of the conversation so far:\n"${summary}"\n[End of Memory Context]`;

    const systemMsgIndex = messages.findIndex((m) => m.role === 'system');
    if (systemMsgIndex !== -1) {
      const updatedMessages = [...messages];
      updatedMessages[systemMsgIndex] = {
        ...updatedMessages[systemMsgIndex],
        content: `${updatedMessages[systemMsgIndex].content}\n\n${injectionText}`,
      };
      return updatedMessages;
    } else {
      return [
        { role: 'system', content: injectionText },
        ...messages,
      ];
    }
  }

  /**
   * Asynchronously update conversation summary in the background
   */
  async updateSummary(sessionId: string, userMsg: string, assistantMsg: string): Promise<void> {
    // Dispatch summarization as a background task to prevent blocking the HTTP response
    try {
      const previousSummary = (await this.retrieveSummary(sessionId)) || 'No prior summary.';
      
      // Resolve provider for cheap background reasoning using general model
      const decision = routingEngine.routeChat({ model: 'llama-3-8b', messages: [] });
      const provider = registry.get(decision.providerId);
      
      if (!provider) {
        throw new Error(`No active provider configured for model ${decision.modelId}`);
      }

      const summaryPrompt = `You are a conversation summarizer. Combine the existing summary with the new conversation turn.
Existing Summary: "${previousSummary}"
User: "${userMsg}"
Assistant: "${assistantMsg}"
Write a concise, 1-2 sentence updated summary capturing key details and facts. Just output the raw summary. Do not include any introductory phrase.`;

      const summaryResponse = await provider.chat({
        model: decision.modelId,
        messages: [{ role: 'user', content: summaryPrompt }],
      }, decision.upstreamModelId);

      const newSummary = summaryResponse.choices[0].message.content.trim();

      // Upsert summary to SQLite database
      const existing = await this.retrieveSummary(sessionId);
      if (existing !== null) {
        await db
          .update(sessionSummaries)
          .set({ summary: newSummary, updatedAt: Date.now() })
          .where(eq(sessionSummaries.sessionId, sessionId));
      } else {
        await db
          .insert(sessionSummaries)
          .values({ sessionId, summary: newSummary, updatedAt: Date.now() });
      }
      
      console.log(`[Graphify] Successfully updated summary for session ${sessionId}: "${newSummary}"`);
    } catch (err: any) {
      console.error(`[Graphify] Error updating summary for session ${sessionId}:`, err.message || err);
    }
  }
}

export const graphifyEngine = new GraphifyEngine();
export default graphifyEngine;

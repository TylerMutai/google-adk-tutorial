import {forwardRef, Inject} from '@nestjs/common';
import {Runner, stringifyContent} from '@google/adk';
import generalAgent from '../agents/general/general.agent.mjs';
import {AiPromptInput} from '@app/ai/lib/dtos/common/ai-prompt.dto.mjs';
import {CloudSqlMemoryService} from './cloudsql-memory.service.mjs';
import {CloudSqlSessionService} from './cloudsql-session.service.mjs';

export class AiService {

  constructor(
    @Inject(forwardRef(() => CloudSqlSessionService))
    private readonly _sessionService: CloudSqlSessionService,
    @Inject(forwardRef(() => CloudSqlMemoryService))
    private readonly _memoryService: CloudSqlMemoryService,
  ) {

  }

  async sendPrompt({ message, phoneNumber }: AiPromptInput) {
    const userId = `YOUR_UNIQUE_USER_ID_HERE`;

    // Session identifiers - 24-hour window (YYYY-MM-DD) - We want to create new sessions every 24 hours.
    const todayStr = new Date().toISOString().split('T')[0];
    const sessionId = `${userId}_${todayStr}`;

    let session = await this._sessionService.getSession({
      appName: `YOUR_APP_NAME_AS_CONFIGURED_IN_GOOGLE_CLOUD`, // Note that your app name can actually be anything (since we have our own implementation of session and memory services), which use Cloud SQL
      userId,
      sessionId,
    });

    const currentDateTime = new Date();

    // Set context variables to session
    const stateChanges: Record<string, any> = {
      'user:profile': JSON.stringify({id: 1, name: 'John Doe'}), // Update this according to your use case.
      'user:id': 1,
      'user:phoneNumber': '123456789',
      'current_datetime': currentDateTime.toLocaleString(),
    };

    if (!session) {
      // summarize previous session if we are creating a new session
      try {
        console.log('Summarizing previous sessions.......');
        await this._sessionService.summarizeOldSessions(userId, 'APP_NAME');
      } catch (e) {
        console.error('Error summarizing previous session: ', e);
      }

      session = await this._sessionService.createSession({
        sessionId,
        appName: `APP_NAME`,
        userId,
        state: stateChanges,
      });
    }
    session.state = stateChanges;

    // set gemini/google env to process
    process.env.GOOGLE_GENAI_USE_VERTEXAI = `YOUR_GOOGLE_GENAI_VERTEX_AI_API_KEY`
    process.env.GEMINI_API_KEY = `YOUR_GEMINI_API_KEY`

    // Context for agents
    const context: any = {
      // set up your re-usable services here (i.e. a users service, auth service etc.)
      // This context is passed to agents for access to re-usable services.
    };

    // Initialize runner with memory service
    const runner = new Runner({
      agent: generalAgent(context),
      appName: `YOUR_APP_NAME`,
      sessionService: this._sessionService,
      memoryService: this._memoryService,
    });


    // Run agent
    const events = runner.runAsync({
      userId,
      sessionId,
      newMessage: { role: 'user', parts: [{ text: message }] },
    });

    let resultText = '';
    for await (const event of events) {
      if (event.content) {
        resultText += stringifyContent(event);
      }
    }

    return { message: resultText };
  }
}

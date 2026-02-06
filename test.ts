import { getDefaultRESTNestApp } from '@app/common/lib/helpers/general/default-nest-app.mjs';
import { CloudSqlSessionService } from './services/cloudsql-session.service.mjs';

const testing = async () => {
  try {
    const nestApp = await getDefaultRESTNestApp();
    const sessionService = nestApp.get(CloudSqlSessionService);

    const session = await sessionService.getSession(
      {
        sessionId: '42d53e31-692d-47d3-b1bf-8df3e7208905',
        appName: 'finbuddy-483510',
        userId: '254703714050',
      });

    console.log('res: ', session);
  } catch (e) {
    console.error(e);
  }
};

testing().then();

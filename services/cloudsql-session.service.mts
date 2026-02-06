import {
  type AppendEventRequest,
  BaseSessionService,
  createEvent,
  createEventActions,
  createSession,
  type CreateSessionRequest,
  type DeleteSessionRequest,
  type Event,
  type GetSessionRequest,
  type ListSessionsRequest,
  type ListSessionsResponse,
  type Session,
} from '@google/adk';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SessionEntity } from '../entities/session.entity.mjs';
import { EventEntity } from '../entities/event.entity.mjs';
import { CloudSqlMemoryService } from './cloudsql-memory.service.mjs';

@Injectable()
export class CloudSqlSessionService extends BaseSessionService {
  constructor(
    @InjectRepository(SessionEntity)
    private sessionsRepository: Repository<SessionEntity>,
    @InjectRepository(EventEntity)
    private eventsRepository: Repository<EventEntity>,
    private memoryService: CloudSqlMemoryService,
  ) {
    super();
  }

  override async createSession({ appName, userId, state, sessionId }: CreateSessionRequest): Promise<Session> {
    const sessionEntity = this.sessionsRepository.create({
      sessionId,
      appName,
      userId,
      state: state || {},
      lastUpdateTime: Date.now(),
    });

    await this.sessionsRepository.save(sessionEntity);

    return this.createSessionFromSessionEntity(sessionEntity);
  }

  override async getSession({ appName, userId, sessionId, config }: GetSessionRequest): Promise<Session | undefined> {
    const sessionEntity = await this.sessionsRepository.createQueryBuilder('session')
    .where('session.sessionId = :sessionId', { sessionId })
    .andWhere('session.appName = :appName', { appName })
    .andWhere('session.userId = :userId', { userId })
    .getOne();

    if (!sessionEntity) {
      return undefined;
    }

    const events = await this.eventsRepository.createQueryBuilder('events')
    .where('events.sessionId = :sessionId', { sessionId: sessionEntity.id })
    .orderBy('events.timestamp', 'DESC')
    .limit(config?.numRecentEvents ? config.numRecentEvents : 25)
    .getMany();

    const eventsArr = events.map(e => this.createEventFromEventEntity(e));

    return createSession({
      id: sessionEntity.sessionId,
      appName: sessionEntity.appName,
      userId: sessionEntity.userId,
      state: sessionEntity.state,
      events: eventsArr,
      lastUpdateTime: Number(sessionEntity.lastUpdateTime),
    });
  }

  override async listSessions({ appName, userId }: ListSessionsRequest): Promise<ListSessionsResponse> {
    const sessionEntities = await this.sessionsRepository.find({
      where: { appName, userId },
      relations: ['events'],
      order: { lastUpdateTime: 'DESC' },
    });

    return {
      sessions: sessionEntities.map(s =>
        createSession({
          id: s.sessionId,
          appName: s.appName,
          userId: s.userId,
          state: s.state,
          events: s.events.map(e => this.createEventFromEventEntity(e)),
          lastUpdateTime: Number(s.lastUpdateTime),
        })),
    };
  }

  override async deleteSession({ appName, userId, sessionId }: DeleteSessionRequest): Promise<void> {
    await this.sessionsRepository.delete({ sessionId, appName, userId });
  }

  override async appendEvent({ session, event }: AppendEventRequest): Promise<Event> {
    await super.appendEvent({ session, event });

    // We need the UUID of the session to link the event
    const sessionEntity = await this.sessionsRepository.findOne({
      where: { sessionId: session.id },
    });

    if (!sessionEntity) {
      throw new Error(`Session with id ${session.id} not found`);
    }

    const eventEntity = this.eventsRepository.create({
      eventId: event.id,
      session: sessionEntity,
      invocationId: event.invocationId,
      author: event.author,
      timestamp: event.timestamp,
      branch: event.branch,
      content: event.content as unknown as Record<string, unknown>,
      actions: event.actions ? { actions: event.actions } : undefined,
    });

    await this.eventsRepository.save(eventEntity);

    // Update session state and lastUpdateTime if stateDelta has at least one key with a value
    const stateDelta = event.actions?.stateDelta;
    const sessionState = sessionEntity.state;

    for (const k of Object.keys(stateDelta)) {
      if (stateDelta[k]) {
        if (sessionState[k] !== stateDelta[k]) {
          sessionState[k] = stateDelta[k];
        }
      }
    }

    await this.sessionsRepository.update(sessionEntity.id, {
      state: sessionState as any,
      lastUpdateTime: Date.now(),
    });

    sessionEntity.state = sessionState;

    return event;
  }

  /**
   * Task to summarize sessions older than the current one.
   */
  public async summarizeOldSessions(userId: string, appName: string) {
    const sessions = await this.sessionsRepository.find({
      where: { appName, userId, isSummarized: false },
      order: { lastUpdateTime: 'DESC' },
      relations: ['events'],
    });

    for (const s of sessions) {
      if (s.events.length > 0) {
        await this.memoryService.addSessionToMemory(this.createSessionFromSessionEntity(s));
        // await this.sessionsRepository.update({ id: s.id, sessionId: s.sessionId }, { isSummarized: true });
      }
    }
  }

  private createEventFromEventEntity(e: EventEntity): Event {
    return createEvent({
      id: e.id,
      invocationId: e.invocationId,
      author: e.author,
      timestamp: Number(e.timestamp),
      branch: e.branch,
      actions: createEventActions(e.actions),
      content: e.content,
    });
  }

  private createSessionFromSessionEntity(sessionEntity: SessionEntity): Session {
    return createSession({
      id: sessionEntity.sessionId,
      appName: sessionEntity.appName,
      userId: sessionEntity.userId,
      state: sessionEntity.state,
      events: sessionEntity.events ? sessionEntity.events?.map(e => this.createEventFromEventEntity(e)) : [],
      lastUpdateTime: Number(sessionEntity.lastUpdateTime),
    });
  }
}

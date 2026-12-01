import { vi } from 'vitest';

import probeData from '@globalping/bot-utils/dist/tests/mocks/probedata.json' assert { type: 'json' };
import type { MeasurementResponse } from 'globalping';
import { Logger, OAuthClient } from '@globalping/bot-utils';
import { ChatInputCommandInteraction, Client, Message } from 'discord.js';
import { DBClient } from '../src/db.js';

export const mockLogger = (): Logger => ({
	info: vi.fn(),
	error: vi.fn(),
	debug: vi.fn(),
}) as any;

export const mockDiscordInteraction = (): ChatInputCommandInteraction => ({
	isChatInputCommand: vi.fn(),
	deferReply: vi.fn(),
	editReply: vi.fn(),
	reply: vi.fn(),
	commandName: 'globalping',
	options: {
		getSubcommand: vi.fn(),
		getString: vi.fn(),
		getNumber: vi.fn(),
		getBoolean: vi.fn(),
	},
	inGuild: () => true,
	guildId: '654',
	channelId: 'C123',
	applicationId: 'A123',
	token: 'message_tok3n',
	user: {
		id: '123',
	},
}) as any;

export const mockDiscordMessage = (): Message => ({
	reply: vi.fn(),
	inGuild: () => true,
	guildId: '654',
	author: {
		id: '123',
	},
	content: '',
	mentions: {
		has: vi.fn(),
	},
	member: {
		permissions: {
			has: vi.fn(),
		},
	},
	client: {
		user: {
			id: '111',
		},
	},
}) as any;

export const mockDiscordClient = (): Client => ({
	rest: {
		post: vi.fn(),
	},
}) as any;

export const mockDBClient = (): DBClient => ({
	getToken: vi.fn(),
	updateToken: vi.fn(),
	updateAuthorizeSession: vi.fn(),
	getDataForAuthorization: vi.fn(),
}) as any;

export const mockPostMeasurement = () => vi.fn();
export const mockGetMeasurement = () => vi.fn();

export const mockAuthClient = (): OAuthClient => ({
	Authorize: vi.fn(),
	Logout: vi.fn(),
	Introspect: vi.fn(),
	Limits: vi.fn(),
	GetToken: vi.fn(),
	TryToRefreshToken: vi.fn(),
	Exchange: vi.fn(),
	RevokeToken: vi.fn(),
}) as any;

export const getDefaultDnsResponse = (): MeasurementResponse => {
	return probeData.dns1 as any;
};

export const getDefaultHttpResponse = (): MeasurementResponse => {
	return probeData.http1 as any;
};

export const getDefaultMtrResponse = (): MeasurementResponse => {
	return probeData.mtr1 as any;
};

export const getDefaultPingResponse = (): MeasurementResponse => {
	return probeData.ping1 as any;
};

export const getDefaultTracerouteResponse = (): MeasurementResponse => {
	return probeData.traceroute1 as any;
};

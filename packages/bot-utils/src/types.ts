import { IncomingMessage, ServerResponse } from 'node:http';

// Docs: https://globalping.io/docs/api.globalping.io

export const ALLOWED_QUERY_TYPES = [
	'ping',
	'traceroute',
	'dns',
	'mtr',
	'http',
] as const;
export type QueryType = (typeof ALLOWED_QUERY_TYPES)[number];

export const ALLOWED_ADDITIONAL_QUERY_TYPES = [ 'auth', 'limits' ] as const;
export type AdditionalQueryType =
	(typeof ALLOWED_ADDITIONAL_QUERY_TYPES)[number];

export const isQueryType = (type: string): type is QueryType => ALLOWED_QUERY_TYPES.includes(type as QueryType)
	|| ALLOWED_ADDITIONAL_QUERY_TYPES.includes(type as AdditionalQueryType);

// filters
export const ALLOWED_LOCATION_TYPES = [
	'continent',
	'region',
	'country',
	'state',
	'city',
	'asn',
	'network',
	'magic',
] as const;
export type LocationType = (typeof ALLOWED_LOCATION_TYPES)[number];
export const isLocationType = (type: string): type is LocationType => ALLOWED_LOCATION_TYPES.includes(type as LocationType);

export const ALLOWED_PING_PROTOCOLS = [ 'ICMP', 'TCP' ] as const;
export type PingProtocol = (typeof ALLOWED_PING_PROTOCOLS)[number];
export const isPingProtocol = (type: string): type is PingProtocol => ALLOWED_PING_PROTOCOLS.includes(type as PingProtocol);

// traceroute
export const ALLOWED_TRACE_PROTOCOLS = [ 'TCP', 'UDP', 'ICMP' ] as const;
export type TraceProtocol = (typeof ALLOWED_TRACE_PROTOCOLS)[number];
export const isTraceProtocol = (type: string): type is TraceProtocol => ALLOWED_TRACE_PROTOCOLS.includes(type as TraceProtocol);

// dns
export const ALLOWED_DNS_TYPES = [
	'A',
	'AAAA',
	'ANY',
	'CNAME',
	'DNSKEY',
	'DS',
	'HTTPS',
	'MX',
	'NS',
	'NSEC',
	'PTR',
	'RRSIG',
	'SOA',
	'TXT',
	'SRV',
	'SVCB',
] as const;
export type DnsType = (typeof ALLOWED_DNS_TYPES)[number];
export const isDnsType = (type: string): type is DnsType => ALLOWED_DNS_TYPES.includes(type as DnsType);

export const ALLOWED_DNS_PROTOCOLS = [ 'UDP', 'TCP' ] as const;
export type DnsProtocol = (typeof ALLOWED_DNS_PROTOCOLS)[number];
export const isDnsProtocol = (type: string): type is DnsProtocol => ALLOWED_DNS_PROTOCOLS.includes(type as DnsProtocol);

// mtr
export const ALLOWED_MTR_PROTOCOLS = [ 'TCP', 'UDP', 'ICMP' ] as const;
export type MtrProtocol = (typeof ALLOWED_MTR_PROTOCOLS)[number];
export const isMtrProtocol = (type: string): type is MtrProtocol => ALLOWED_MTR_PROTOCOLS.includes(type as MtrProtocol);

// http
export const ALLOWED_HTTP_PROTOCOLS = [ 'HTTP', 'HTTPS', 'HTTP2' ] as const;
export type HttpProtocol = (typeof ALLOWED_HTTP_PROTOCOLS)[number];
export const isHttpProtocol = (type: string): type is HttpProtocol => ALLOWED_HTTP_PROTOCOLS.includes(type as HttpProtocol);

export const ALLOWED_HTTP_METHODS = [ 'HEAD', 'GET', 'OPTIONS' ] as const;
export type HttpMethod = (typeof ALLOWED_HTTP_METHODS)[number];
export const isHttpMethod = (type: string): type is HttpMethod => ALLOWED_HTTP_METHODS.includes(type as HttpMethod);

export interface AuthToken {
	access_token: string;
	token_type: string;
	expires_in: number;
	refresh_token: string;
	expiry: number; // Unix timestamp
	isAnonymous?: boolean;
}

export interface CustomRoute {
	path: string;
	method: string | string[];
	handler: (req: IncomingMessage, res: ServerResponse) => void;
}

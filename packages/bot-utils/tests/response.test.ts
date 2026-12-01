import { describe, expect, it } from 'vitest';

import { Flags } from '../src/flags.js';
import {
	codeBlock,
	codeBlockLength,
	fullResultsFooter,
	getAccountName,
	getMoreCreditsRequiredAuthError,
	getMoreCreditsRequiredNoAuthError,
	getNoCreditsAuthError,
	getNoCreditsNoAuthError,
	LinkBlockType,
	responseHeader,
	responseText,
	shareMessageFooter,
	truncationText,
} from '../src/response.js';
import type { FailureSource, MeasurementResultItem } from 'globalping';

describe('Response', () => {
	const boldSeparator = '*';

	describe('shareMessageFooter', () => {
		it('ok', () => {
			const id = 'abc123';
			const text = shareMessageFooter(id, boldSeparator, LinkBlockType.AngleBrackets);
			expect(text).to.equal('> *View the results online: <https://globalping.io?measurement=abc123>*\n');
		});
	});

	describe('fullResultsFooter', () => {
		it('ok', () => {
			const id = 'abc123';
			const text = fullResultsFooter(id, boldSeparator, LinkBlockType.AngleBrackets);
			expect(text).to.equal('> *Full results available here: <https://globalping.io?measurement=abc123>*\n');
		});
	});

	describe('responseHeader', () => {
		it('no state no tag', () => {
			const pingResult: MeasurementResultItem = {
				probe: {
					continent: 'EU',
					region: 'Western Europe',
					country: 'AT',
					state: '',
					city: 'Vienna',
					asn: 12_345,
					longitude: 0,
					latitude: 0,
					network: 'My Network',
					resolvers: [],
					tags: [],
				},
				result: {
					status: 'in-progress',
					rawOutput: '',
				},
			};
			const tag = undefined;
			const text = responseHeader(pingResult, tag, boldSeparator);
			expect(text).to.equal('> *Vienna, AT, EU, My Network (AS12345)*\n');
		});
	});

	describe('responseHeader', () => {
		it('state and tags', () => {
			const pingResult: MeasurementResultItem = {
				probe: {
					continent: 'NA',
					region: 'Northern America',
					country: 'US',
					state: 'GA',
					city: 'Atlanta',
					asn: 12_345,
					longitude: 0,
					latitude: 0,
					network: 'My Network',
					resolvers: [],
					tags: [ 'tag-1', 'tag-2' ],
				},
				result: {
					status: 'in-progress',
					rawOutput: '',
				},
			};
			const text = responseHeader(pingResult, 'tag-1', boldSeparator);
			expect(text).to.equal('> *Atlanta (GA), US, NA, My Network (AS12345), (tag-1)*\n');
		});
	});

	const probe: MeasurementResultItem['probe'] = {
		continent: 'EU',
		region: 'Western Europe',
		country: 'AT',
		state: '',
		city: 'Vienna',
		asn: 12_345,
		longitude: 0,
		latitude: 0,
		network: 'My Network',
		resolvers: [],
		tags: [],
	};

	const offlineResult: MeasurementResultItem = {
		probe,
		result: {
			status: 'offline',
			rawOutput: 'This probe is currently offline. Please try again later.',
		},
	};

	describe('responseHeader', () => {
		it('labels failed results by their failure source', () => {
			const labels: [FailureSource, string][] = [
				[ 'target', 'Target error' ],
				[ 'resolver', 'Resolver error' ],
				[ 'internal', 'Internal error' ],
			];

			for (const [ failureSource, label ] of labels) {
				const result: MeasurementResultItem = {
					probe,
					result: { status: 'failed', rawOutput: '', failureSource },
				};

				expect(responseHeader(result, 'tag-1', boldSeparator)).to.equal(`> *Vienna, AT, EU, My Network (AS12345), (tag-1) — ${label}*\n`);
			}
		});

		it('labels failed results without a failure source as Error', () => {
			const result: MeasurementResultItem = {
				probe,
				result: { status: 'failed', rawOutput: '' },
			};

			expect(responseHeader(result, undefined, boldSeparator)).to.equal('> *Vienna, AT, EU, My Network (AS12345) — Error*\n');
		});

		it('labels offline results as Probe offline', () => {
			expect(responseHeader(offlineResult, undefined, boldSeparator)).to.equal('> *Vienna, AT, EU, My Network (AS12345) — Probe offline*\n');
		});
	});

	describe('responseText', () => {
		const flags: Flags = {
			cmd: 'ping',
			target: 'example.com',
			from: 'world',
			limit: 1,
		};

		const failedResult: MeasurementResultItem = {
			probe,
			result: {
				status: 'failed',
				rawOutput: '\nInternal probe error.\n',
				failureSource: 'internal',
			},
		};

		it('renders the raw output of failed results in every mode', () => {
			const expected = { text: codeBlock('Internal probe error.'), truncated: false };

			expect(responseText(failedResult, flags, 1000)).to.deep.equal(expected);
			expect(responseText(failedResult, { ...flags, latency: true }, 1000)).to.deep.equal(expected);
			expect(responseText(failedResult, { ...flags, cmd: 'http', method: 'GET' }, 1000)).to.deep.equal(expected);
			expect(responseText(failedResult, { ...flags, cmd: 'http', method: 'GET', full: true }, 1000)).to.deep.equal(expected);
		});

		it('renders the raw output of offline results', () => {
			const expected = { text: codeBlock('This probe is currently offline. Please try again later.'), truncated: false };

			expect(responseText(offlineResult, { ...flags, latency: true }, 1000)).to.deep.equal(expected);
		});

		it('truncates the raw output of failed results', () => {
			const truncationLimit = codeBlockLength + truncationText.length + 'Inte'.length;

			expect(responseText(failedResult, { ...flags, latency: true }, truncationLimit)).to.deep.equal({
				text: codeBlock('Inte' + truncationText),
				truncated: true,
			});
		});
	});

	describe('getAccountName', () => {
		it('names the user of a personal token', () => {
			expect(getAccountName({ active: true, username: 'john' })).toBe('john');
		});

		it('names the org of an org token, and the user it acts through', () => {
			expect(getAccountName({ active: true, username: 'john', organization: 'john-org' })).toBe('john-org (via john)');
		});
	});

	describe('getMoreCreditsRequiredAuthError', () => {
		it('should return correct error', () => {
			const error = getMoreCreditsRequiredAuthError(5, 2, 300);
			expect(error).toEqual(new Error('You only have 2 credits remaining, and 5 were required. Try requesting fewer probes or wait 5 minutes for the rate limit to reset. You can get higher limits by sponsoring us or hosting probes. Learn more at https://dash.globalping.io?view=add-credits.'));
		});
	});

	describe('getNoCreditsAuthError', () => {
		it('should return correct error', () => {
			const error = getNoCreditsAuthError(60);
			expect(error).toEqual(new Error('You have run out of credits for this session. You can wait 1 minute for the rate limit to reset or get higher limits by sponsoring us or hosting probes. Learn more at https://dash.globalping.io?view=add-credits.'));
		});
	});

	describe('getMoreCreditsRequiredNoAuthError', () => {
		it('should return correct error', () => {
			const error = getMoreCreditsRequiredNoAuthError(2, 1, 245);
			expect(error).toEqual(new Error('You only have 1 credit remaining, and 2 were required. Try requesting fewer probes or wait 4 minutes for the rate limit to reset. You can get higher limits by creating an account. Sign up at https://dash.globalping.io?view=add-credits.'));
		});
	});

	describe('getNoCreditsNoAuthError', () => {
		it('should return correct error', () => {
			const error = getNoCreditsNoAuthError(10);
			expect(error).toEqual(new Error('You have run out of credits for this session. You can wait 10 seconds for the rate limit to reset or get higher limits by creating an account. Sign up at https://dash.globalping.io?view=add-credits.'));
		});
	});
});

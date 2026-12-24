// A separate audit probe, deliberately invalid. See docs/INTEGRATION.md.
import type { BtcWalletConfig } from '@tetherto/wdk-wallet-btc'
const nodeGuide = { network: 'mainnet' } satisfies BtcWalletConfig
const btcHost = { network: 'bitcoin', host: 'electrum.blockstream.info', port: 50001 } satisfies BtcWalletConfig
const sdkOverview = { provider: 'https://blockstream.info/api' } satisfies BtcWalletConfig
const control = { network: 'testnet', bip: 84, client: { type: 'electrum', clientConfig: { host: 'example.invalid', port: 50002, protocol: 'tls' } } } satisfies BtcWalletConfig

// Contract addresses for X7 Finance on BASE (chainId: 8453)
export const CONTRACTS = {
    // Core Lending
    LENDING_POOL: "0x4eE199B7DFED6B96402623BdEcf2B1ae2f3750Dd",
    LENDING_POOL_RESERVE: "0x1C17a7E472CDded644b1a9bC2dd52304d6215Af3",
    FLASH_LOAN: "0x0000000000000000000000000000000000000000", // Not yet deployed

    // Tokens
    WETH: "0x4200000000000000000000000000000000000006",
    USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    DAI: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb",

    // X7 Tokens
    X7D: "0x446906ed090364EC7d1b16cA8Fb6D0fFC50854bD",
    X7DAO: "0xa30494c8bE9360a1Dd25108b7074628274b9fd6c",
    X7R: "0xEe6bA04895613b20a9B200e9EB25293576f8F1e4",

    // Constellation Tokens (collateral reserves)
    X7101: "0x6b7B78552aCB26B161f39E5731B1A2ebc2436253",
    X7102: "0xA4A002ee15Ed6fc6C9459e4789856dD20ffdfe62",
    X7103: "0xfF3a265b30450b41BaCf1B2413792da4769C7003",
    X7104: "0xEDFc68F09d4B6211ede5ee06acF9f560FC561F04",
    X7105: "0x941d37f4BCc92236ebE5aF46777b7E816d6d418A",

    // Xchange DEX
    XCHANGE_FACTORY: "0x8B76C05676D205563ffC1cbd11c0A6e3d83929c5",
    XCHANGE_ROUTER: "0xC2defaD879dC426F5747F2A5b067De070928AA50",
    XCHANGE_ROUTER_WITH_DISCOUNTS: "0x6fD8d2a09a090A69d05b0d21a3c187de6a9A57E7",
    XCHANGE_METADATA: "0x56e65598370a7d342B19D40D5b65DB697Ceb0C74",
    XCHANGE_CREATE: "0xf4C0124b9a862a281379374e3CCc564acC68a5af",
    XCHANGE_DISCOUNT_AUTHORITY: "0xa817b10d727bfdffd4a3c87a26ed5fa376d0eece",

    // Liquidity Hubs
    X7R_LIQUIDITY_HUB: "0xAA5Fa9dAD086c16B5aa5213e7c20a12A4880898e",
    X7DAO_LIQUIDITY_HUB: "0x8a829554B0EFc245f3B0e3C17a731336b907E205",
    X7100_LIQUIDITY_HUB: "0xa6433641803102AC2be4fff17C339762d9C9C2E0",

    // Discount Authorities
    X7R_DISCOUNT_AUTHORITY: "0xdd2cd5fe4248fd5656d3240eb7fdbd5c9930a686",
    X7DAO_DISCOUNT_AUTHORITY: "0x864c53a08a99dadc219b309aa867c45d222d0938",
    X7100_DISCOUNT_AUTHORITY: "0x383f768222818ae9c391600913dd8ab309254f39",

    // Loan Terms (Initial Liquidity Loans)
    ILL_001: "0x7400165E167479a3c81C8fC8CC3df3D2a92E9017",
    ILL_003: "0x74001C747B6cc9091EE63bC9424DfF633FBAc617",
    ILL_004: "0x3c0E49D9b72FdDAeF36e2962368b073Bc5A76481",
    ILL_005: "0x90482AD3aa56675ba313dAC14C3a7717bAD5B24D",

    // NFTs
    MAGISTER_NFT: "0x54E52e3Df66Ee56871c3c7672aD6F04889C11477",
    ECOSYSTEM_MAXI: "0x6d998487609941C2BCf4731f612277b748406Af8",
    LIQUIDITY_MAXI: "0xBc7A6859514D1874d2F14Af083F4e86DDd79fd32",
    DEX_MAXI: "0x1AC7633C465f87A5620703eC27cf067588BDb095",
    BORROWING_MAXI: "0xE1c7244Cc32980Db8dB191FD87731E091057Dc6F",

    // Incentives & Discounts
    BORROWING_INCENTIVE: "0x56e29cbecb79557deb6e6536a871d6f255df3e70",
    LENDING_DISCOUNT_AUTHORITY: "0x758808B831E3f58c040c1D4A179EFFc9f2e31E0C",

    // Splitters & Treasuries
    TREASURY_SPLITTER: "0x75cb47A14BFEb7EFB7fD616904935E44F19580BE",
    ECOSYSTEM_SPLITTER: "0xA65DF22BC2ec986859B43D1803b75D48232f2902",
    PROFIT_SPLITTER: "0x33648435164bAa6B62a6bBF81748906Bd3300C36",
    LIQUIDITY_TREASURY: "0xc6726216f8f77Ac17ACc0B2Fb28310B5F283241e",

    // Utilities
    TOKEN_TIME_LOCK: "0xeB108169a1962874A02bbBBAE8F123C97EA297dA",
    TOKEN_BURNER: "0xA649b52295b4DB30648e633504f1714337603DEa",
    PIONEER_REWARD_POOL: "0x70000299Ee8910cCaCD97B1bB560E34F49c9e4f7",
} as const

// Check if a contract address is deployed (not zero address)
export const isContractDeployed = (address: string): boolean => address !== "0x0000000000000000000000000000000000000000"

// ABIs (simplified - full ABIs would be generated from contracts)
export const LENDING_POOL_ABI = [
    // View functions
    "function getPoolBalance(address token) view returns (uint256)",
    "function getAvailableLiquidity(address token) view returns (uint256)",
    "function getLoanTerms() view returns (address[])",
    "function getUserLoans(address user) view returns (uint256[])",
    "function getLoanInfo(uint256 loanId) view returns (tuple(address borrower, address token, uint256 amount, uint256 fee, uint256 startTime, uint256 endTime, uint8 status))",

    // Flash Loan
    "function flashLoan(address token, uint256 amount, bytes calldata data)",

    // Micro Loan
    "function requestMicroLoan(address token, uint256 amount, uint256 duration)",
    "function repayMicroLoan(uint256 loanId)",

    // Liquidity Provision
    "function deposit(address token, uint256 amount)",
    "function withdraw(address token, uint256 amount)",
    "function getUserDeposit(address user, address token) view returns (uint256)",

    // Events
    "event FlashLoanExecuted(address indexed borrower, address indexed token, uint256 amount, uint256 fee)",
    "event MicroLoanCreated(uint256 indexed loanId, address indexed borrower, address indexed token, uint256 amount)",
    "event MicroLoanRepaid(uint256 indexed loanId, uint256 fee)",
    "event DepositMade(address indexed user, address indexed token, uint256 amount)",
    "event WithdrawalMade(address indexed user, address indexed token, uint256 amount)",
] as const

export const X7D_ABI = [
    "function deposit() payable",
    "function withdraw(uint256 amount)",
    "function balanceOf(address account) view returns (uint256)",
    "function stake(uint256 amount, uint256 duration)",
    "function unstake(uint256 stakeId)",
    "function getStakeInfo(uint256 stakeId) view returns (tuple(uint256 amount, uint256 startTime, uint256 endTime, uint256 rewards))",
] as const

export const LOAN_TERM_ABI = [
    "function getOriginationFee() view returns (uint256)",
    "function getRetentionFee() view returns (uint256)",
    "function getDuration() view returns (uint256)",
    "function getMinAmount() view returns (uint256)",
    "function getMaxAmount() view returns (uint256)",
    "function isActive() view returns (bool)",
] as const

export const ERC20_ABI = [
    "function balanceOf(address owner) view returns (uint256)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function approve(address spender, uint256 amount) returns (bool)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function transferFrom(address from, address to, uint256 amount) returns (bool)",
    "function decimals() view returns (uint8)",
    "function symbol() view returns (string)",
    "function name() view returns (string)",
    "event Approval(address indexed owner, address indexed spender, uint256 value)",
    "event Transfer(address indexed from, address indexed to, uint256 value)",
] as const

export const FLASH_LOAN_ABI = [
    // View functions
    "function fee() view returns (uint256)",
    "function maxFlashLoan(address token) view returns (uint256)",
    "function flashFee(address token, uint256 amount) view returns (uint256)",
    "function getAgentProfile(address agent) view returns (tuple(uint256 loanCount, uint256 totalVolume, uint256 successCount, uint256 firstLoanTime, uint256 lastLoanTime))",
    "function getAgentTier(address agent) view returns (uint256)",
    "function agents(address) view returns (uint256 loanCount, uint256 totalVolume, uint256 successCount, uint256 firstLoanTime, uint256 lastLoanTime)",
    "function paused() view returns (bool)",
    "function LENDING_POOL() view returns (address)",
    "function TREASURY() view returns (address)",
    "function X7_ECOSYSTEM() view returns (address)",
    "function WETH() view returns (address)",

    // Write functions
    "function flashLoan(address receiver, address token, uint256 amount, bytes calldata data)",
    "function pause()",
    "function unpause()",
    "function rescueTokens(address token, uint256 amount)",

    // Events
    "event FlashLoan(address indexed initiator, address indexed receiver, address indexed token, uint256 amount, uint256 fee, uint256 timestamp)",
    "event ReputationUpdated(address indexed agent, uint256 loanCount, uint256 totalVolume, uint256 tier)",
] as const

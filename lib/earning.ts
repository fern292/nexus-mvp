/** Who a coin is staked with, by the key of the token that stands for it. */
const STAKED: Record<string, string> = {
  "0xae7ab96520de3a18e5e111b5eaab095312d7fe84": "Lido", // stETH
  "0x7f39c581f595b53c5cb19bd0b3f8da6c935e2ca0": "Lido", // wstETH
  "0xae78736cd615f374d3085123a210448e74fc6393": "Rocket Pool", // rETH
  "0xbe9895146f7af43049ca1c1ae358b0541ea49704": "Coinbase", // cbETH
  "0xcd5fe23c85820f7b72d0926fc9b05b43e359b7ee": "ether.fi", // weETH
  "0x35fa164735182de50811e8e2e824cfb9b6118ac2": "ether.fi", // eETH
  "0xac3e018457b222d93114458476f3e3416abbe38f": "Frax", // sfrxETH
  "0xd5f7838f5c461feff7fe49ea5ebaf7728bb0adfa": "Mantle", // mETH
  "0xbf5495efe5db9ce00f80364c8b423567e58d2110": "Renzo", // ezETH
  "0xa1290d69c65a6fe4df752f95823fae25cb99e5a7": "Kelp", // rsETH
  "0xf1c9acdc66974dfb6decb12aa385b9cd01190e38": "StakeWise", // osETH
  "0xf951e335afb289353dc249e82926178eac7ded78": "Swell", // swETH
  "0x9d39a5de30e57443bff2a8307a4256c8797a3497": "Ethena", // sUSDe
  "coingecko:benqi-liquid-staked-avax": "BENQI", // sAVAX
  "coingecko:jito-staked-sol": "Jito", // jitoSOL
  "coingecko:msol": "Marinade", // mSOL
  "coingecko:blazestake-staked-sol": "BlazeStake", // bSOL
};

/** Who a coin is staked with. Null for any other coin. */
export const stakedWith = (contract: string): string | null => STAKED[contract] ?? null;

/**
 * Tokens a lending service gives for coins someone lends out, by the symbol of the coin. One is
 * always worth one of that coin, and there are more of them every second. All addresses are from
 * the services' own lists, and were checked on each network.
 */
export const LENT: Record<string, Record<"Aave" | "Compound", Record<string, string>>> = {
  ethereum: {
    Aave: {
      WETH: "0x4d5f47fa6a74757f35c14fd3a6ef8e3c9bc514e8",
      wstETH: "0x0b925ed163218f6662a35e0f0371ac234f9e9371",
      WBTC: "0x5ee5bf7ae06d1be5997a1a72006fe6c607ec6de8",
      USDC: "0x98c23e9d8f34fefb1b7bd6a91b7ff122f4e16f5c",
      DAI: "0x018008bfb33d285247a21d44e50697654f754e63",
      LINK: "0x5e8c8a7243651db1384c0ddfdbe39761e8e7e51a",
      AAVE: "0xa700b4eb416be35b2911fd5dee80678ff64ff6c9",
      cbETH: "0x977b6fc5de62598b08c85ac8cf2b745874e8b78c",
      USDT: "0x23878914efe38d27c4d67ab83ed1b93a74d4086a",
      rETH: "0xcc9ee9483f662091a1de4795249e24ac0ac2630f",
      UNI: "0xf6d2224916ddfbbab6e6bd0d1b7034f4ae0cab18",
      PYUSD: "0x0c0d01abf3e6adfca0989ebba9d6e85dd58eab1e",
      weETH: "0xbdfa7b7893081b35fb54027489e2bc7a38275129",
      cbBTC: "0x5c647ce0ae10658ec44fa4e11a51c96e94efd1dd",
    },
    Compound: {
      USDC: "0xc3d688b66703497daa19211eedff47f25384cdc3",
      WETH: "0xa17581a9e3356d9a858b789d68b4d866e593ae94",
      USDT: "0x3afdc9bca9213a35503b077a6072f3d0d5ab0840",
    },
  },
  base: {
    Aave: {
      WETH: "0xd4a0e0b9149bcee3c920d2e00b5de09138fd8bb7",
      cbETH: "0xcf3d55c10db69f28fd1a75bd73f3d8a2d9c595ad",
      wstETH: "0x99cbc45ea5bb7ef3a5bc08fb1b7e56bb2442ef0d",
      USDC: "0x4e65fe4dba92790696d040ac24aa414708f5c0ab",
      cbBTC: "0xbdb9300b7cde636d9cd4aff00f6f009ffbbc8ee6",
      EURC: "0x90da57e0a6c0d166bf15764e03b83745dc90025b",
      AAVE: "0x67eaf2bee4384a2f84da9eb8105c661c123736ba",
    },
    Compound: {
      USDC: "0xb125e6687d4313864e53df431d5425969c15eb2f",
      WETH: "0x46e6b214b524310239732d51387075e0e70970bf",
    },
  },
  arbitrum: {
    Aave: {
      DAI: "0x82e64f49ed5ec1bc6e43dad4fc8af9bb3a2312ee",
      LINK: "0x191c10aa4af7c30e871e70c95db0e4eb77237530",
      WBTC: "0x078f358208685046a11c85e8ad32895ded33a249",
      WETH: "0xe50fa9b3c56ffb159cb0fca61f5c9d750e8128c8",
      USDT: "0x6ab707aca953edaefbc4fd23ba73294241490620",
      AAVE: "0xf329e36c7bf6e5e86ce2150875a84ce77f477375",
      wstETH: "0x513c7e3a9c69ca3e22550ef58ac1c0088e918fff",
      rETH: "0x8eb270e296023e9d92081fdf967ddd7878724424",
      USDC: "0x724dc807b04555b71ed48a6896b6f41593b8c637",
      ARB: "0x6533afac2e7bccb20dca161449a13a32d391fb00",
    },
    Compound: {
      USDC: "0x9c4ec768c28520b50860ea7a15bd7213a9ff58bf",
      WETH: "0x6f7d514bbd4aff3bcd1140b7344b32f063dee486",
      USDT: "0xd98be00b5d27fc98112bde293e487f8d4ca57d07",
    },
  },
  optimism: {
    Aave: {
      DAI: "0x82e64f49ed5ec1bc6e43dad4fc8af9bb3a2312ee",
      LINK: "0x191c10aa4af7c30e871e70c95db0e4eb77237530",
      WBTC: "0x078f358208685046a11c85e8ad32895ded33a249",
      WETH: "0xe50fa9b3c56ffb159cb0fca61f5c9d750e8128c8",
      USDT: "0x6ab707aca953edaefbc4fd23ba73294241490620",
      AAVE: "0xf329e36c7bf6e5e86ce2150875a84ce77f477375",
      OP: "0x513c7e3a9c69ca3e22550ef58ac1c0088e918fff",
      wstETH: "0xc45a479877e1e9dfe9fcd4056c699575a1045daa",
      rETH: "0x724dc807b04555b71ed48a6896b6f41593b8c637",
      USDC: "0x38d693ce1df5aadf7bc62595a37d667ad57922e5",
    },
    Compound: {
      USDC: "0x2e44e174f7d53f0212823acc11c01a11d58c5bcb",
      USDT: "0x995e394b8b2437ac8ce61ee0bc610d617962b214",
      WETH: "0xe36a30d249f7761327fd973001a32010b521b6fd",
    },
  },
  polygon: {
    Aave: {
      DAI: "0x82e64f49ed5ec1bc6e43dad4fc8af9bb3a2312ee",
      LINK: "0x191c10aa4af7c30e871e70c95db0e4eb77237530",
      WBTC: "0x078f358208685046a11c85e8ad32895ded33a249",
      WETH: "0xe50fa9b3c56ffb159cb0fca61f5c9d750e8128c8",
      USDT: "0x6ab707aca953edaefbc4fd23ba73294241490620",
      AAVE: "0xf329e36c7bf6e5e86ce2150875a84ce77f477375",
      WPOL: "0x6d80113e533a2c0fe82eabd35f1875dcea89ea97",
      wstETH: "0xf59036caebea7dc4b86638dfa2e3c97da9fccd40",
      USDC: "0xa4d94019934d8333ef880abffbf2fdd611c762bd",
    },
    // Its USDC market there is for an older kind that was brought over, which is another coin.
    Compound: { USDT: "0xaeb318360f27748acb200ce616e389a6c9409a07" },
  },
  bsc: {
    Aave: {
      CAKE: "0x4199cc1f5ed0d796563d7ccb2e036253e2c18281",
      WBNB: "0x9b00a09492a626678e5a3009982191586c444df9",
      BTCB: "0x56a7ddc4e848ebf43845854205ad71d5d5f72d3d",
      ETH: "0x2e94171493fabe316b6205f1585779c887771e2f",
      USDC: "0x00901a076785e0906d1028c7d6372d247bec7d61",
      USDT: "0xa9251ca9de909cb71783723713b21e4233fbf1b1",
      FDUSD: "0x75bd1a659bdc62e4c313950d44a2416fab43e785",
      wstETH: "0xbdfd4e51d3c14a232135f04988a42576efb31519",
    },
    Compound: {},
  },
  avax: {
    Aave: {
      DAI: "0x82e64f49ed5ec1bc6e43dad4fc8af9bb3a2312ee",
      LINK: "0x191c10aa4af7c30e871e70c95db0e4eb77237530",
      USDC: "0x625e7708f30ca75bfd92586e17077590c60eb4cd",
      WBTC: "0x078f358208685046a11c85e8ad32895ded33a249",
      WETH: "0xe50fa9b3c56ffb159cb0fca61f5c9d750e8128c8",
      USDT: "0x6ab707aca953edaefbc4fd23ba73294241490620",
      AAVE: "0xf329e36c7bf6e5e86ce2150875a84ce77f477375",
      WAVAX: "0x6d80113e533a2c0fe82eabd35f1875dcea89ea97",
      sAVAX: "0x513c7e3a9c69ca3e22550ef58ac1c0088e918fff",
      "BTC.b": "0x8ffdf2de812095b1d19cb146e4c004587c0a0692",
      GHO: "0xf611aeb5013fd2c0511c9cd55c7dc5c1140741a6",
      EURC: "0x8a9fde6925a839f6b1932d16b36ac026f8d3fbdb",
    },
    Compound: {},
  },
};

/** Tokens that count what someone owes to Aave, by the symbol of the coin they borrowed. */
export const OWED: Record<string, Record<string, string>> = {
  ethereum: {
    WETH: "0xea51d7853eefb32b6ee06b1c12e6dcca88be0ffe",
    wstETH: "0xc96113eed8cab59cd8a66813bcb0ceb29f06d2e4",
    WBTC: "0x40aabef1aa8f0eec637e0e7d92fbffb2f26a8b7b",
    USDC: "0x72e95b8931767c79ba4eee721354d6e99a61d004",
    DAI: "0xcf8d0c70c850859266f5c338b38f9d663181c314",
    LINK: "0x4228f8895c7dda20227f6a5c6751b8ebf19a6ba8",
    USDT: "0x6df1c1e379bc5a00a7b4c6e67a203333772f45a8",
    PYUSD: "0x57b67e4de077085fd0af2174e9c14871be664546",
    cbBTC: "0xeb284a70557efe3591b9e6d9d720040e02c54a4d",
    GHO: "0x786dbff3f1292ae8f92ea68cf93c30b34b1ed04b",
  },
  base: {
    WETH: "0x24e6e0795b3c7c71d965fcc4f371803d1c1dca1e",
    wstETH: "0x41a7c3f5904ad176dacbb1d99101f59ef0811dc1",
    USDC: "0x59dca05b6c26dbd64b5381374aaac5cd05644c28",
    cbBTC: "0x05e08702028de6aad395dc6478b554a56920b9ad",
    EURC: "0x03d01595769333174036832e18fa2f17c74f8161",
    GHO: "0x38e59ade183bbeb94583d44213c8f3297e9933e9",
  },
  arbitrum: {
    DAI: "0x8619d80fb0141ba7f184cbf22fd724116d9f7ffc",
    LINK: "0x953a573793604af8d41f306feb8274190db4ae0e",
    WBTC: "0x92b42c66840c7ad907b4bf74879ff3ef7c529473",
    WETH: "0x0c84331e39d6658cd6e6b9ba04736cc4c4734351",
    USDT: "0xfb00ac187a8eb5afae4eace434f493eb62672df7",
    wstETH: "0x77ca01483f379e58174739308945f044e1a764dc",
    USDC: "0xf611aeb5013fd2c0511c9cd55c7dc5c1140741a6",
    ARB: "0x44705f578135cc5d703b4c9c122528c73eb87145",
    GHO: "0x18248226c16bf76c032817854e7c83a2113b4f06",
  },
  optimism: {
    DAI: "0x8619d80fb0141ba7f184cbf22fd724116d9f7ffc",
    LINK: "0x953a573793604af8d41f306feb8274190db4ae0e",
    WBTC: "0x92b42c66840c7ad907b4bf74879ff3ef7c529473",
    WETH: "0x0c84331e39d6658cd6e6b9ba04736cc4c4734351",
    USDT: "0xfb00ac187a8eb5afae4eace434f493eb62672df7",
    OP: "0x77ca01483f379e58174739308945f044e1a764dc",
    wstETH: "0x34e2ed44ef7466d5f9e0b782b5c08b57475e7907",
    USDC: "0x5d557b07776d12967914379c71a1310e917c7555",
  },
  polygon: {
    DAI: "0x8619d80fb0141ba7f184cbf22fd724116d9f7ffc",
    LINK: "0x953a573793604af8d41f306feb8274190db4ae0e",
    WBTC: "0x92b42c66840c7ad907b4bf74879ff3ef7c529473",
    WETH: "0x0c84331e39d6658cd6e6b9ba04736cc4c4734351",
    USDT: "0xfb00ac187a8eb5afae4eace434f493eb62672df7",
    WPOL: "0x4a1c3ad6ed28a636ee1751c69071f6be75deb8b8",
    wstETH: "0x77fa66882a8854d883101fb8501bd3cad347fc32",
    USDC: "0xe701126012ec0290822eea17b794454d1af8b030",
  },
  bsc: {
    CAKE: "0xe20dbc7119c635b1b51462f844861258770e0699",
    WBNB: "0x0e76414d433ddfe8004d2a7505d218874875a996",
    BTCB: "0x7b1e82f4f542fbb25d64c5523fe3e44abe4f2702",
    ETH: "0x8fdea7891b4d6dbdc746309245b316af691a636c",
    USDC: "0xcdbbed5606d9c5c98eeedd67933991dc17f0c68d",
    USDT: "0xf8bb2be50647447fb355e3a77b81be4db64107cd",
    FDUSD: "0xe628b8a123e6037f1542e662b9f55141a16945c8",
    wstETH: "0x2c391998308c56d7572a8f501d58cb56fb9fe1c5",
  },
  avax: {
    DAI: "0x8619d80fb0141ba7f184cbf22fd724116d9f7ffc",
    LINK: "0x953a573793604af8d41f306feb8274190db4ae0e",
    USDC: "0xfccf3cabbe80101232d343252614b6a3ee81c989",
    WBTC: "0x92b42c66840c7ad907b4bf74879ff3ef7c529473",
    WETH: "0x0c84331e39d6658cd6e6b9ba04736cc4c4734351",
    USDT: "0xfb00ac187a8eb5afae4eace434f493eb62672df7",
    WAVAX: "0x4a1c3ad6ed28a636ee1751c69071f6be75deb8b8",
    "BTC.b": "0xa8669021776bc142dfca87c21b4a52595bcbb40a",
    GHO: "0x38d693ce1df5aadf7bc62595a37d667ad57922e5",
    EURC: "0x5d557b07776d12967914379c71a1310e917c7555",
  },
};

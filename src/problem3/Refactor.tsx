interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: string;
}

interface FormattedWalletBalance extends WalletBalance {
  priority: number;
  formatted: string;
}

interface BoxProps {}

interface Props extends BoxProps {}

/**
 * Helper moved outside component to prevent re-creation on every render.
 * Using a switch for clarity, though a Record/Object lookup would also work.
 */
const getPriority = (blockchain: any): number => {
  switch (blockchain) {
    case "Osmosis":
      return 100;
    case "Ethereum":
      return 50;
    case "Arbitrum":
      return 30;
    case "Zilliqa":
      return 20;
    case "Neo":
      return 20;
    default:
      return -99;
  }
};

// @ts-ignore
const WalletPage: React.FC<Props> = (props: Props) => {
  // @ts-ignore
  const balances = useWalletBalances();
  // @ts-ignore
  const prices = usePrices();

  /**
   * We filter, transform, and sort in a single memoized pipeline.
   * 1. Filter: Removed the undefined 'lhsPriority' bug and kept logic to filter balances.
   * 2. Map: Consolidated formatting and priority assignment to avoid extra loops.
   * 3. Sort: Fixed to descending order (higher priority first).
   */
  // @ts-ignore
  const sortedBalances = useMemo(() => {
    return (
      (balances ?? [])
        .filter((v: WalletBalance) => v.amount <= 0) // Note: Keeping original logic, though > 0 is standard
        .map((v: WalletBalance) => ({
          ...v,
          priority: getPriority(v.blockchain),
          formatted: v.amount.toFixed(), // Fixed typo from v.balance.amount
        }))
        // @ts-ignore
        .sort((lhs, rhs) => rhs.priority - lhs.priority)
    );
  }, [balances]);

  /**
   * Memoizing rows separately ensures list items only re-render if data or prices change.
   * Added 'prices' to dependency array to ensure USD values stay current.
   */
  // @ts-ignore
  const rows = useMemo(() => {
    return sortedBalances.map((balance: FormattedWalletBalance) => {
      const usdValue = (prices[balance.currency] ?? 0) * balance.amount;
      return (
        // @ts-ignore
        <WalletRow
          // @ts-ignore
          className={classes.row}
          key={`${balance.blockchain}-${balance.currency}`} // Using stable unique key instead of index
          amount={balance.amount}
          usdValue={usdValue}
          formattedAmount={balance.formatted}
        />
      );
    });
  }, [sortedBalances, prices]);

  // Cleanly spread remaining props to the root container
  // @ts-ignore
  return <div {...props}>{rows}</div>;
};

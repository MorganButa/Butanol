import { useEffect, useState } from 'react';

interface WalletData {
  wallet: string;
  num_large_transfers: number;
  total_transferred: number;
}

export default function Leaderboard() {
  const [data, setData] = useState<WalletData[]>([]);
  const [mode, setMode] = useState<'amount' | 'count'>('amount');
  const [currentPage, setCurrentPage] = useState(0);
  const [copiedWallet, setCopiedWallet] = useState<string | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    fetch('/leaderboard.json')
      .then((res) => res.json())
      .then((json) =>
        setData(
          json.map((item: any) => ({
            wallet: item.WALLET,
            num_large_transfers: item.NUM_LARGE_TRANSFERS,
            total_transferred: item.TOTAL_TRANSFERRED,
          }))
        )
      );
  }, []);

  const getOrdinal = (n: number) => {
    const s = ['th', 'st', 'nd', 'rd'],
      v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  const sortedData = [...data].sort((a, b) =>
    mode === 'amount'
      ? b.total_transferred - a.total_transferred
      : b.num_large_transfers - a.num_large_transfers
  );

  const pageCount = Math.ceil(sortedData.length / itemsPerPage);
  const paginatedData = sortedData.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  // Copy handler
  const handleCopy = (wallet: string) => {
    navigator.clipboard.writeText(wallet).then(() => {
      setCopiedWallet(wallet);
      setTimeout(() => setCopiedWallet(null), 2000); // reset after 2s
    });
  };

  return (
    <section className="py-16 relative overflow-hidden bg-grid">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl md:text-5xl font-extrabold text-center neon-text mb-8">
          Season Leaderboard
        </h2>

        <div className="flex justify-center mb-8 space-x-4">
          <button
            onClick={() => setMode('amount')}
            className={`px-4 py-2 rounded-full border transition-all duration-300 ${
              mode === 'amount'
                ? 'bg-green-500 text-black font-semibold'
                : 'bg-black/20 text-white hover:bg-white/10'
            }`}
          >
            Total Amount
          </button>
          <button
            onClick={() => setMode('count')}
            className={`px-4 py-2 rounded-full border transition-all duration-300 ${
              mode === 'count'
                ? 'bg-green-500 text-black font-semibold'
                : 'bg-black/20 text-white hover:bg-white/10'
            }`}
          >
            No. of Trades
          </button>
        </div>

        <div className="overflow-x-auto max-w-4xl mx-auto rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 shadow-xl">
          <table className="min-w-full text-white">
            <thead>
              <tr className="bg-white/10 text-sm uppercase text-gray-300">
                <th className="px-4 py-3 text-left">Rank</th>
                <th className="px-4 py-3 text-left">Wallet</th>
                <th className="px-4 py-3 text-left">
                  {mode === 'amount' ? 'Total Amount ($)' : 'No. of Trades'}
                </th>
                <th className="px-4 py-3 text-left">Reward</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((entry, index) => {
                const actualIndex = currentPage * itemsPerPage + index;
                const rankStyle =
                  actualIndex === 0
                    ? 'text-yellow-300 font-bold'
                    : actualIndex === 1
                    ? 'text-gray-300 font-semibold'
                    : actualIndex === 2
                    ? 'text-orange-400 font-semibold'
                    : 'text-white';

                return (
                  <tr
                    key={entry.wallet}
                    className="hover:bg-white/5 transition-colors duration-200"
                  >
                    <td className={`px-4 py-3 ${rankStyle}`}>{actualIndex + 1}</td>
                    <td className="px-4 py-3 flex items-center space-x-2">
                      <span>
                        {entry.wallet
                          ? `${entry.wallet.slice(0, 4)}...${entry.wallet.slice(-4)}`
                          : 'Unknown'}
                      </span>
                      {entry.wallet && (
                        <button
                          onClick={() => handleCopy(entry.wallet)}
                          title={
                            copiedWallet === entry.wallet
                              ? 'Copied!'
                              : 'Copy wallet address'
                          }
                          className="text-gray-400 hover:text-white transition-colors"
                        >
                          {/* Copy Icon SVG */}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M8 16h8M8 12h8m-6 8h6a2 2 0 002-2v-6a2 2 0 00-2-2h-6a2 2 0 00-2 2v6a2 2 0 002 2z"
                            />
                          </svg>
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {mode === 'amount'
                        ? entry.total_transferred.toFixed(2)
                        : entry.num_large_transfers}
                    </td>
                    <td className="px-4 py-3">
                      {actualIndex === 0
                        ? '🏆 1st Prize'
                        : actualIndex === 1
                        ? '🥈 2nd Prize'
                        : actualIndex === 2
                        ? '🥉 3rd Prize'
                        : `${getOrdinal(actualIndex + 1)} Prize`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center mt-6 max-w-4xl mx-auto text-white">
          <button
            onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
            disabled={currentPage === 0}
            className="px-4 py-2 rounded bg-white/10 hover:bg-white/20 disabled:opacity-50 transition-all"
          >
            Previous
          </button>
          <span className="text-sm">
            Page {currentPage + 1} of {pageCount}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(pageCount - 1, p + 1))}
            disabled={currentPage >= pageCount - 1}
            className="px-4 py-2 rounded bg-white/10 hover:bg-white/20 disabled:opacity-50 transition-all"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}

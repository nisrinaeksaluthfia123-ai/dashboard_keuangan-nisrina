import { useEffect, useState } from "react";
import StatCard from "./components/StatCard";

const INITIAL_SUMMARY = {
  balance: 145200000,
  income: 48900000,
  expense: 17450000,
  savingsRate: 64.3,
};

const INITIAL_TRANSACTIONS = [
  {
    id: "TRX-1001",
    title: "Invoice Proyek Aplikasi Kasir",
    category: "Pendapatan",
    date: "16 Des 2026",
    amount: 22000000,
    status: "Selesai",
  },
  {
    id: "TRX-1002",
    title: "Perpanjangan Hosting & Domain",
    category: "Infrastruktur",
    date: "15 Des 2026",
    amount: -1850000,
    status: "Selesai",
  },
  {
    id: "TRX-1003",
    title: "Komisi Affiliate & Royalti",
    category: "Pendapatan",
    date: "13 Des 2026",
    amount: 6400000,
    status: "gagal",
  },
];

function formatRupiah(num) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

function recalculateSummary(prevSummary, deltaAmount) {
  const nextIncome =
    deltaAmount > 0 ? prevSummary.income + deltaAmount : prevSummary.income;
  const nextExpense =
    deltaAmount < 0
      ? prevSummary.expense + Math.abs(deltaAmount)
      : prevSummary.expense;
  const nextBalance = prevSummary.balance + deltaAmount;
  const nextSavingsRate =
    nextIncome > 0
      ? Number((((nextIncome - nextExpense) / nextIncome) * 100).toFixed(1))
      : 0;

  return {
    balance: nextBalance,
    income: nextIncome,
    expense: nextExpense,
    savingsRate: nextSavingsRate,
  };
}

export default function App() {
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Pendapatan");
  const [amount, setAmount] = useState("");

  const [loadingApi, setLoadingApi] = useState(false);
  const [apiMessage, setApiMessage] = useState("");

  async function syncFromRestApi() {
    try {
      setLoadingApi(true);
      setApiMessage("");

      const res = await fetch(
        "https://jsonplaceholder.typicode.com/posts?_limit=3"
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const posts = await res.json();
      const apiTransactions = posts.map((post, idx) => {
        const isExpense = idx === 1;
        const nominal = (idx + 1) * 1500000;
        return {
          id: `API-${post.id}`,
          title: post.title.slice(0, 42),
          category: isExpense ? "Infrastruktur" : "Pendapatan",
          date: "16 Des 2026",
          amount: isExpense ? -nominal : nominal,
          status: "Selesai",
        };
      });

      setTransactions((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const freshFromApi = apiTransactions.filter(
          (item) => !existingIds.has(item.id)
        );
        const merged = [...freshFromApi, ...prev];

        const income = merged
          .filter((t) => t.amount > 0)
          .reduce((acc, t) => acc + t.amount, 0);
        const expense = merged
          .filter((t) => t.amount < 0)
          .reduce((acc, t) => acc + Math.abs(t.amount), 0);
        const balance = 145200000 + income - expense;
        const savingsRate =
          income > 0
            ? Number((((income - expense) / income) * 100).toFixed(1))
            : 0;

        setSummary({ balance, income, expense, savingsRate });
        return merged;
      });

      setApiMessage("Data berhasil disinkronkan");
    } catch {
      setApiMessage("Gagal terhubung ke API");
    } finally {
      setLoadingApi(false);
    }
  }

  useEffect(() => {
    // syncFromRestApi();
  }, []);

  function handleAddTransaction(e) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !numericAmount) return;

    const finalAmount =
      category === "Pendapatan"
        ? Math.abs(numericAmount)
        : -Math.abs(numericAmount);

    const newTrx = {
      id: `TRX-${Date.now()}`,
      title: title.trim(),
      category,
      date: "16 Des 2026",
      amount: finalAmount,
      status: "Selesai",
    };

    setTransactions((prev) => [newTrx, ...prev]);
    setSummary((prev) => recalculateSummary(prev, finalAmount));
    setApiMessage("");
    setTitle("");
    setAmount("");
  }

  function handleDeleteTransaction(id) {
    const target = transactions.find((trx) => trx.id === id);
    if (!target) return;

    setTransactions((prev) => prev.filter((trx) => trx.id !== id));
    setSummary((prev) => {
      const nextIncome =
        target.amount > 0 ? Math.max(0, prev.income - target.amount) : prev.income;
      const nextExpense =
        target.amount < 0
          ? Math.max(0, prev.expense - Math.abs(target.amount))
          : prev.expense;
      const nextBalance = prev.balance - target.amount;
      const nextSavingsRate =
        nextIncome > 0
          ? Number((((nextIncome - nextExpense) / nextIncome) * 100).toFixed(1))
          : 0;

      return {
        balance: nextBalance,
        income: nextIncome,
        expense: nextExpense,
        savingsRate: nextSavingsRate,
      };
    });
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-slate-100 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Dashboard Keuangan
            </h1>
            <p className="text-sm text-slate-400">
              Ringkasan arus kas, input transaksi &amp; integrasi RESTful API
            </p>
          </div>
          <button
            type="button"
            onClick={syncFromRestApi}
            disabled={loadingApi}
            className="w-fit rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
          >
            {loadingApi ? "Menyinkronkan..." : "Sinkronkan API"}
          </button>
        </header>

        {apiMessage && (
          <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs text-slate-300">
            {apiMessage}
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Saldo"
            value={formatRupiah(summary.balance)}
            subtitle="Akumulasi seluruh rekening"
            badge="Aktif"
          />
          <StatCard
            title="Pemasukan"
            value={formatRupiah(summary.income)}
            subtitle="Bulan berjalan"
            badge="+12.4%"
          />
          <StatCard
            title="Pengeluaran"
            value={formatRupiah(summary.expense)}
            subtitle="Bulan berjalan"
          />
          <StatCard
            title="Rasio Tabungan"
            value={`${summary.savingsRate}%`}
            subtitle="Dari total pemasukan"
          />
        </section>

        <form
          onSubmit={handleAddTransaction}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:grid-cols-4"
        >
          <input
            type="text"
            placeholder="Judul transaksi (mis. Gaji / Beli Alat)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="Pendapatan">Pendapatan (+)</option>
            <option value="Pengeluaran">Pengeluaran (-)</option>
            <option value="Infrastruktur">Infrastruktur (-)</option>
          </select>
          <input
            type="number"
            placeholder="Nominal (contoh: 500000)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            Simpan Transaksi
          </button>
        </form>

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 px-5 py-4">
            <h2 className="text-base font-semibold text-white">
              Riwayat Transaksi
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3">Transaksi</th>
                  <th className="px-5 py-3">Kategori</th>
                  <th className="px-5 py-3">Tanggal</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Nominal</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {transactions.map((trx) => {
                  const isPositive = trx.amount >= 0;
                  return (
                    <tr key={trx.id} className="hover:bg-slate-800/40">
                      <td className="px-5 py-3.5 font-medium text-white">
                        {trx.title}
                      </td>
                      <td className="px-5 py-3.5 text-slate-300">
                        {trx.category}
                      </td>
                      <td className="px-5 py-3.5 text-slate-400">
                        {trx.date}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            trx.status === "Selesai"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-amber-500/10 text-amber-400"
                          }`}
                        >
                          {trx.status}
                        </span>
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-semibold ${
                          isPositive ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {isPositive ? "+" : "-"}
                        {formatRupiah(Math.abs(trx.amount))}
                      </td>
                      <td>
                        <td className="px-5 py-3.5 text-right">
  <button
    type="button"
    onClick={() => handleDeleteTransaction(trx.id)}
    className="rounded-md bg-rose-600 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-rose-500"
  >
    Hapus
  </button>
</td>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

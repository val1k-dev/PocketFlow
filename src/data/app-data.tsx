import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "money_manager_app_data_v1";

export async function clearAppDataForTests() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export type TransactionType = "income" | "expense";

export type Transaction = {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
};

export type Reservation = {
  id: string;
  title: string;
  amount: number;
  category: string;
};

export type AppData = {
  name: string;
  currency: string;
  monthlyIncome: number;
  monthlyIncomeStartDate?: string;
  monthlyIncomeSkippedMonths?: string[];
  monthlyRequiredExpenses?: number;
  monthlyRequiredExpensesStartDate?: string;
  monthlyRequiredExpensesSkippedMonths?: string[];
  monthlyExpenseBudget?: number;
  postingMonthOverride?: string;
  transactions: Transaction[];
  reservations?: Reservation[];
};

type NewTransaction = Omit<Transaction, "id">;
type NewReservation = Omit<Reservation, "id">;

type AppDataContextValue = {
  data: AppData | null;
  isLoading: boolean;
  loadError: string | null;
  retryLoad: () => void;
  completeSetup: (
    name: string,
    monthlyIncome: number,
    monthlyExpenses: number,
  ) => Promise<void>;
  addTransaction: (transaction: NewTransaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  reserveMoney: (reservation: NewReservation) => Promise<void>;
  releaseReservation: (id: string) => Promise<void>;
  spendReservation: (id: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  updateCurrency: (currency: string) => Promise<void>;
  updateMonthlyIncome: (amount: number) => Promise<void>;
  updateMonthlyRequiredExpenses: (amount: number) => Promise<void>;
  updatePostingMonth: (monthKey: string | null) => Promise<void>;
  resetApp: () => Promise<void>;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== "object" || value === null) return false;

  const transaction = value as Record<string, unknown>;
  return (
    typeof transaction.id === "string" &&
    typeof transaction.title === "string" &&
    typeof transaction.amount === "number" &&
    Number.isFinite(transaction.amount) &&
    (transaction.type === "income" || transaction.type === "expense") &&
    typeof transaction.category === "string" &&
    typeof transaction.date === "string"
  );
}

function isReservation(value: unknown): value is Reservation {
  if (typeof value !== "object" || value === null) return false;

  const reservation = value as Record<string, unknown>;
  return (
    typeof reservation.id === "string" &&
    typeof reservation.title === "string" &&
    typeof reservation.amount === "number" &&
    Number.isFinite(reservation.amount) &&
    reservation.amount > 0 &&
    typeof reservation.category === "string"
  );
}

function isLocalDateString(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && getLocalDate(date) === value;
}

function isMonthKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}$/.test(value)) {
    return false;
  }
  const month = Number(value.slice(5));
  return month >= 1 && month <= 12;
}

function isAppData(value: unknown): value is AppData {
  if (typeof value !== "object" || value === null) return false;

  const appData = value as Record<string, unknown>;
  const monthlyRequiredExpenses =
    appData.monthlyRequiredExpenses ?? appData.monthlyExpenseBudget;
  return (
    typeof appData.name === "string" &&
    typeof appData.currency === "string" &&
    typeof appData.monthlyIncome === "number" &&
    Number.isFinite(appData.monthlyIncome) &&
    (appData.monthlyIncomeStartDate === undefined ||
      isLocalDateString(appData.monthlyIncomeStartDate)) &&
    (appData.monthlyIncomeSkippedMonths === undefined ||
      (Array.isArray(appData.monthlyIncomeSkippedMonths) &&
        appData.monthlyIncomeSkippedMonths.every(isMonthKey))) &&
    (appData.monthlyRequiredExpensesStartDate === undefined ||
      isLocalDateString(appData.monthlyRequiredExpensesStartDate)) &&
    (appData.monthlyRequiredExpensesSkippedMonths === undefined ||
      (Array.isArray(appData.monthlyRequiredExpensesSkippedMonths) &&
        appData.monthlyRequiredExpensesSkippedMonths.every(isMonthKey))) &&
    (appData.postingMonthOverride === undefined ||
      isMonthKey(appData.postingMonthOverride)) &&
    typeof monthlyRequiredExpenses === "number" &&
    Number.isFinite(monthlyRequiredExpenses) &&
    monthlyRequiredExpenses >= 0 &&
    Array.isArray(appData.transactions) &&
    appData.transactions.every(isTransaction) &&
    (appData.reservations === undefined ||
      (Array.isArray(appData.reservations) &&
        appData.reservations.every(isReservation)))
  );
}

export function getMonthlyRequiredExpenses(data: AppData) {
  return data.monthlyRequiredExpenses ?? data.monthlyExpenseBudget ?? 0;
}

function getTransactionMonth(transaction: Transaction) {
  const recurringPrefixes = [
    "monthly-income-",
    "monthly-required-expenses-",
  ];
  const recurringPrefix = recurringPrefixes.find((prefix) =>
    transaction.id.startsWith(prefix),
  );
  if (recurringPrefix) {
    const recurringMonth = transaction.id.slice(recurringPrefix.length);
    if (isMonthKey(recurringMonth)) return recurringMonth;
  }
  return getMonthKey(transaction.date);
}

export function getAccountBalance(data: AppData, asOfDate = getLocalDate()) {
  return data.transactions.reduce(
    (balance, transaction) =>
      transaction.date > asOfDate
        ? balance
        : balance +
          (transaction.type === "income"
            ? transaction.amount
            : -transaction.amount),
    0,
  );
}

export function getReservedAmount(data: AppData) {
  return (data.reservations ?? []).reduce(
    (total, reservation) => total + reservation.amount,
    0,
  );
}

export function getAvailableToSpend(data: AppData) {
  const today = getLocalDate();
  const monthKey = data.postingMonthOverride ?? getMonthKey(today);
  const monthTotals = data.transactions.reduce(
    (totals, transaction) => {
      if (getTransactionMonth(transaction) !== monthKey) return totals;
      if (transaction.type === "income") {
        totals.income += transaction.amount;
      } else {
        totals.expenses += transaction.amount;
      }
      return totals;
    },
    { income: 0, expenses: 0 },
  );
  const requiredExpensesHold = getRequiredExpensesHold(data, monthKey, today);
  return Math.max(
    0,
    monthTotals.income -
      monthTotals.expenses -
      getReservedAmount(data) -
      requiredExpensesHold,
  );
}

function getRequiredExpensesHold(
  data: AppData,
  monthKey: string,
  today: string,
) {
  const startDate = data.monthlyRequiredExpensesStartDate;
  const amount = getMonthlyRequiredExpenses(data);
  if (
    !startDate ||
    amount <= 0 ||
    monthKey < getMonthKey(startDate) ||
    data.monthlyRequiredExpensesSkippedMonths?.includes(monthKey)
  ) {
    return 0;
  }

  if (monthKey === getMonthKey(today) && today < startDate) return 0;

  const expense = data.transactions.find(
    (transaction) =>
      transaction.id === getMonthlyRequiredExpensesId(monthKey),
  );
  return expense ? Math.max(0, amount - expense.amount) : amount;
}

function createId() {
  return `${Date.now()}-${Math.random()}`;
}

export function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getPostingDate(data: AppData, fallbackDate = getLocalDate()) {
  return data.postingMonthOverride
    ? `${data.postingMonthOverride}-01`
    : fallbackDate;
}

function getMonthKey(date: string) {
  return date.slice(0, 7);
}

function getMonthlyIncomeId(monthKey: string) {
  return `monthly-income-${monthKey}`;
}

function getMonthlyRequiredExpensesId(monthKey: string) {
  return `monthly-required-expenses-${monthKey}`;
}

function getMonthlyIncomeDueDate(year: number, monthIndex: number, day: number) {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  const dueDay = Math.min(day, lastDay);
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(dueDay).padStart(2, "0")}`;
}

function isUpcomingMonthlyTransaction(
  transaction: Transaction,
  idPrefix: string,
  startDate: string | undefined,
  today: string,
) {
  if (!startDate || !transaction.id.startsWith(idPrefix)) return false;

  const monthKey = transaction.id.slice(idPrefix.length);
  if (!isMonthKey(monthKey)) return false;

  const [year, month] = monthKey.split("-").map(Number);
  const startDay = Number(startDate.slice(-2));
  return getMonthlyIncomeDueDate(year, month - 1, startDay) > today;
}

function getRecurringMonthHorizonEnd(today: string) {
  const [year, month] = today.split("-").map(Number);
  return new Date(year, month - 1 + 12, 1, 12);
}

function addDueMonthlyIncome(data: AppData, today: string): AppData {
  const startDate = data.monthlyIncomeStartDate;
  if (!startDate || data.monthlyIncome <= 0) return data;

  const [startYear, startMonth, startDay] = startDate.split("-").map(Number);
  const skippedMonths = new Set(data.monthlyIncomeSkippedMonths ?? []);
  const transactions = [...data.transactions];
  const endMonth = getRecurringMonthHorizonEnd(today);

  for (
    let month = new Date(startYear, startMonth - 1, 1, 12);
    month <= endMonth;
    month.setMonth(month.getMonth() + 1)
  ) {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const monthKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
    const dueDate = getMonthlyIncomeDueDate(year, monthIndex, startDay);
    if (dueDate < startDate || skippedMonths.has(monthKey)) {
      continue;
    }

    const alreadyRecorded = transactions.some(
      (transaction) => transaction.id === getMonthlyIncomeId(monthKey),
    );
    if (alreadyRecorded) continue;

    transactions.push({
      id: getMonthlyIncomeId(monthKey),
      title: "Monthly income",
      amount: data.monthlyIncome,
      type: "income",
      category: "Salary",
      date: getPostingDate(data, dueDate),
    });
  }

  return { ...data, transactions };
}

function addDueMonthlyRequiredExpenses(data: AppData, today: string): AppData {
  const startDate = data.monthlyRequiredExpensesStartDate;
  const amount = getMonthlyRequiredExpenses(data);
  if (!startDate || amount <= 0) return data;

  const [startYear, startMonth, startDay] = startDate.split("-").map(Number);
  const skippedMonths = new Set(
    data.monthlyRequiredExpensesSkippedMonths ?? [],
  );
  const transactions = [...data.transactions];
  const endMonth = getRecurringMonthHorizonEnd(today);

  for (
    let month = new Date(startYear, startMonth - 1, 1, 12);
    month <= endMonth;
    month.setMonth(month.getMonth() + 1)
  ) {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const monthKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
    const dueDate = getMonthlyIncomeDueDate(year, monthIndex, startDay);
    if (dueDate < startDate || skippedMonths.has(monthKey)) {
      continue;
    }

    if (
      transactions.some(
        (transaction) =>
          transaction.id === getMonthlyRequiredExpensesId(monthKey),
      )
    ) {
      continue;
    }

    transactions.push({
      id: getMonthlyRequiredExpensesId(monthKey),
      title: "Monthly required expenses",
      amount,
      type: "expense",
      category: "Other",
      date: getPostingDate(data, dueDate),
    });
  }

  return { ...data, transactions };
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const dataRef = useRef<AppData | null>(null);
  const writeQueue = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const storedData = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedData === null) {
          if (active) {
            dataRef.current = null;
            setData(null);
          }
          return;
        }

        const parsedData: unknown = JSON.parse(storedData);
        if (!isAppData(parsedData)) {
          throw new Error("Saved data has an invalid format.");
        }

        const transactions =
          parsedData.monthlyRequiredExpenses === undefined &&
          parsedData.monthlyExpenseBudget !== undefined
            ? parsedData.transactions.filter(
                (transaction) =>
                  !(
                    transaction.id.endsWith("-expense") &&
                    transaction.title === "Starting expenses" &&
                    transaction.type === "expense" &&
                    transaction.category === "Other" &&
                    transaction.amount === parsedData.monthlyExpenseBudget
                  ),
              )
            : parsedData.transactions;
        const legacyStartingIncome =
          parsedData.monthlyIncomeStartDate === undefined
            ? transactions.find(
                (transaction) =>
                  transaction.type === "income" &&
                  transaction.title === "Starting income" &&
                  transaction.category === "Salary" &&
                  transaction.amount === parsedData.monthlyIncome &&
                  isLocalDateString(transaction.date),
              )
            : undefined;
        const legacyStartingExpenses =
          parsedData.monthlyRequiredExpensesStartDate === undefined
            ? transactions.find(
                (transaction) =>
                  transaction.type === "expense" &&
                  transaction.title === "Starting expenses" &&
                  transaction.category === "Other" &&
                  transaction.amount === getMonthlyRequiredExpenses(parsedData) &&
                  isLocalDateString(transaction.date),
              )
            : undefined;
        const monthlyIncomeStartDate =
          parsedData.monthlyIncomeStartDate ??
          legacyStartingIncome?.date ??
          getLocalDate();
        const normalizedTransactions = transactions.map((transaction) =>
          transaction === legacyStartingIncome
            ? {
                ...transaction,
                id: getMonthlyIncomeId(getMonthKey(transaction.date)),
                title: "Monthly income",
              }
            : transaction === legacyStartingExpenses
              ? {
                  ...transaction,
                  id: getMonthlyRequiredExpensesId(
                    getMonthKey(transaction.date),
                  ),
                  title: "Monthly required expenses",
                }
              : transaction,
        );
        const normalizedDataWithIncome = addDueMonthlyIncome(
          {
            ...parsedData,
            monthlyIncomeStartDate,
            monthlyIncomeSkippedMonths:
              parsedData.monthlyIncomeSkippedMonths ?? [],
            monthlyRequiredExpenses: getMonthlyRequiredExpenses(parsedData),
            monthlyRequiredExpensesStartDate:
              parsedData.monthlyRequiredExpensesStartDate ??
              legacyStartingExpenses?.date ??
              monthlyIncomeStartDate,
            monthlyRequiredExpensesSkippedMonths:
              parsedData.monthlyRequiredExpensesSkippedMonths ?? [],
            reservations: parsedData.reservations ?? [],
            transactions: normalizedTransactions,
          },
          getLocalDate(),
        );
        const normalizedData = addDueMonthlyRequiredExpenses(
          normalizedDataWithIncome,
          getLocalDate(),
        );
        const normalizedJson = JSON.stringify(normalizedData);
        if (normalizedJson !== storedData) {
          await AsyncStorage.setItem(STORAGE_KEY, normalizedJson);
        }

        if (active) {
          dataRef.current = normalizedData;
          setData(normalizedData);
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Couldn't load local data.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadData();
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const updateData = useCallback(
    async (createNextData: (current: AppData | null) => AppData) => {
      const operation = writeQueue.current.then(async () => {
        const nextData = createNextData(dataRef.current);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
        dataRef.current = nextData;
        setData(nextData);
      });
      writeQueue.current = operation.catch(() => undefined);
      await operation;
    },
    [],
  );

  const completeSetup = useCallback(
    async (name: string, monthlyIncome: number, monthlyExpenses: number) => {
      const date = getLocalDate();
      const transactions: Transaction[] = [];

      if (monthlyIncome > 0) {
        transactions.push({
          id: getMonthlyIncomeId(getMonthKey(date)),
          title: "Monthly income",
          amount: monthlyIncome,
          type: "income",
          category: "Salary",
          date,
        });
      }
      if (monthlyExpenses > 0) {
        transactions.push({
          id: getMonthlyRequiredExpensesId(getMonthKey(date)),
          title: "Monthly required expenses",
          amount: monthlyExpenses,
          type: "expense",
          category: "Other",
          date,
        });
      }

      await updateData(() => {
        const nextData = {
          name: name.trim(),
          currency: "EUR",
          monthlyIncome,
          monthlyIncomeStartDate: date,
          monthlyIncomeSkippedMonths: [],
          monthlyRequiredExpenses: monthlyExpenses,
          monthlyRequiredExpensesStartDate: date,
          monthlyRequiredExpensesSkippedMonths: [],
          transactions,
          reservations: [],
        };
        const dataWithIncome = addDueMonthlyIncome(nextData, date);
        return addDueMonthlyRequiredExpenses(dataWithIncome, date);
      });
    },
    [updateData],
  );

  const addTransaction = useCallback(
    async (transaction: NewTransaction) => {
      if (!Number.isFinite(transaction.amount) || transaction.amount <= 0) {
        throw new Error("Transaction amount must be greater than zero.");
      }
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        if (
          transaction.type === "expense" &&
          transaction.amount > getAvailableToSpend(current)
        ) {
          throw new Error("Expense exceeds your available balance.");
        }
        return {
          ...current,
          transactions: [
            ...current.transactions,
            { ...transaction, id: createId() },
          ],
        };
      });
    },
    [updateData],
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        const transaction = current.transactions.find(
          (item) => item.id === id,
        );
        if (!transaction) throw new Error("Transaction no longer exists.");
        const transactions = current.transactions.filter(
          (item) => item.id !== id,
        );
        const reservations = current.reservations ?? [];
        const monthlyIncomeMonth = transaction.id.startsWith(
          "monthly-income-",
        )
          ? transaction.id.slice("monthly-income-".length)
          : null;
        const monthlyRequiredExpensesMonth = transaction.id.startsWith(
          "monthly-required-expenses-",
        )
          ? transaction.id.slice("monthly-required-expenses-".length)
          : null;
        const nextBalance = getAccountBalance(
          { ...current, transactions },
          getLocalDate(),
        );
        const reservedAmount = reservations.reduce(
          (total, item) => total + item.amount,
          0,
        );
        if (
          transaction.type === "income" &&
          reservations.length > 0 &&
          nextBalance < reservedAmount
        ) {
          throw new Error(
            "Release some reserved money before deleting this income.",
          );
        }
        return {
          ...current,
          transactions,
          monthlyIncomeSkippedMonths: monthlyIncomeMonth
            ? [
                ...new Set([
                  ...(current.monthlyIncomeSkippedMonths ?? []),
                  monthlyIncomeMonth,
                ]),
              ]
            : current.monthlyIncomeSkippedMonths,
          monthlyRequiredExpensesSkippedMonths: monthlyRequiredExpensesMonth
            ? [
                ...new Set([
                  ...(current.monthlyRequiredExpensesSkippedMonths ?? []),
                  monthlyRequiredExpensesMonth,
                ]),
              ]
            : current.monthlyRequiredExpensesSkippedMonths,
        };
      });
    },
    [updateData],
  );

  const reserveMoney = useCallback(
    async (reservation: NewReservation) => {
      if (
        !reservation.title.trim() ||
        !reservation.category.trim() ||
        !Number.isFinite(reservation.amount) ||
        reservation.amount <= 0
      ) {
        throw new Error("Enter a name, category, and amount greater than zero.");
      }
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        if (reservation.amount > getAvailableToSpend(current)) {
          throw new Error("Reservation exceeds your available balance.");
        }
        return {
          ...current,
          reservations: [
            ...(current.reservations ?? []),
            {
              ...reservation,
              title: reservation.title.trim(),
              id: createId(),
            },
          ],
        };
      });
    },
    [updateData],
  );

  const releaseReservation = useCallback(
    async (id: string) => {
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        const reservations = current.reservations ?? [];
        if (!reservations.some((reservation) => reservation.id === id)) {
          throw new Error("Reservation no longer exists.");
        }
        return {
          ...current,
          reservations: reservations.filter(
            (reservation) => reservation.id !== id,
          ),
        };
      });
    },
    [updateData],
  );

  const spendReservation = useCallback(
    async (id: string) => {
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        const reservations = current.reservations ?? [];
        const reservation = reservations.find((item) => item.id === id);
        if (!reservation) throw new Error("Reservation no longer exists.");
        return {
          ...current,
          transactions: [
            ...current.transactions,
            {
              id: createId(),
              title: reservation.title,
              amount: reservation.amount,
              type: "expense",
              category: reservation.category,
              date: getPostingDate(current),
            },
          ],
          reservations: reservations.filter((item) => item.id !== id),
        };
      });
    },
    [updateData],
  );

  const updateName = useCallback(
    async (name: string) => {
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        return { ...current, name: name.trim() };
      });
    },
    [updateData],
  );

  const updateCurrency = useCallback(
    async (currency: string) => {
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        return { ...current, currency };
      });
    },
    [updateData],
  );

  const updateMonthlyIncome = useCallback(
    async (amount: number) => {
      if (!Number.isFinite(amount) || amount < 0) {
        throw new Error("Monthly income must be a non-negative number.");
      }
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        const today = getLocalDate();
        const isRestarting = current.monthlyIncome === 0 && amount > 0;
        const monthlyIncomeStartDate = isRestarting
          ? today
          : current.monthlyIncomeStartDate;
        const nextData = {
          ...current,
          monthlyIncome: amount,
          monthlyIncomeStartDate,
          monthlyIncomeSkippedMonths: isRestarting
            ? (current.monthlyIncomeSkippedMonths ?? []).filter(
                (monthKey) => monthKey !== getMonthKey(today),
              )
            : current.monthlyIncomeSkippedMonths,
          transactions: current.transactions.flatMap((transaction) => {
            if (
              !isUpcomingMonthlyTransaction(
                transaction,
                "monthly-income-",
                monthlyIncomeStartDate,
                today,
              )
            ) {
              return [transaction];
            }
            return amount > 0 ? [{ ...transaction, amount }] : [];
          }),
        };
        return addDueMonthlyIncome(nextData, today);
      });
    },
    [updateData],
  );

  const updateMonthlyRequiredExpenses = useCallback(
    async (amount: number) => {
      if (!Number.isFinite(amount) || amount < 0) {
        throw new Error(
          "Monthly required expenses must be a non-negative number.",
        );
      }
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        const today = getLocalDate();
        const isRestarting =
          current.monthlyRequiredExpenses === 0 && amount > 0;
        const monthlyRequiredExpensesStartDate = isRestarting
          ? today
          : current.monthlyRequiredExpensesStartDate;
        const nextData = {
          ...current,
          monthlyRequiredExpenses: amount,
          monthlyRequiredExpensesStartDate,
          monthlyRequiredExpensesSkippedMonths: isRestarting
            ? (current.monthlyRequiredExpensesSkippedMonths ?? []).filter(
                (monthKey) => monthKey !== getMonthKey(today),
              )
            : current.monthlyRequiredExpensesSkippedMonths,
          transactions: current.transactions.flatMap((transaction) => {
            if (
              !isUpcomingMonthlyTransaction(
                transaction,
                "monthly-required-expenses-",
                monthlyRequiredExpensesStartDate,
                today,
              )
            ) {
              return [transaction];
            }
            return amount > 0 ? [{ ...transaction, amount }] : [];
          }),
        };
        return addDueMonthlyRequiredExpenses(nextData, today);
      });
    },
    [updateData],
  );

  const updatePostingMonth = useCallback(
    async (monthKey: string | null) => {
      if (monthKey !== null && !isMonthKey(monthKey)) {
        throw new Error("Entry month must be a valid year and month.");
      }
      await updateData((current) => {
        if (!current) throw new Error("Profile hasn't been created yet.");
        return {
          ...current,
          postingMonthOverride: monthKey ?? undefined,
        };
      });
    },
    [updateData],
  );

  const resetApp = useCallback(async () => {
    const operation = writeQueue.current.then(async () => {
      await AsyncStorage.removeItem(STORAGE_KEY);
      dataRef.current = null;
      setData(null);
      setLoadError(null);
    });
    writeQueue.current = operation.catch(() => undefined);
    await operation;
  }, []);

  const value = useMemo(
    () => ({
      data,
      isLoading,
      loadError,
      retryLoad: () => setLoadAttempt((attempt) => attempt + 1),
      completeSetup,
      addTransaction,
      deleteTransaction,
      reserveMoney,
      releaseReservation,
      spendReservation,
      updateName,
      updateCurrency,
      updateMonthlyIncome,
      updateMonthlyRequiredExpenses,
      updatePostingMonth,
      resetApp,
    }),
    [
      data,
      isLoading,
      loadError,
      completeSetup,
      addTransaction,
      deleteTransaction,
      reserveMoney,
      releaseReservation,
      spendReservation,
      updateName,
      updateCurrency,
      updateMonthlyIncome,
      updateMonthlyRequiredExpenses,
      updatePostingMonth,
      resetApp,
    ],
  );

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData must be used within AppDataProvider.");
  }
  return context;
}

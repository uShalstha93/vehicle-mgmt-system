import { vehicles, transactions, assets, users, type Vehicle, type InsertVehicle, type Transaction, type InsertTransaction, type VehicleWithTransactions, type Asset, type InsertAsset, type User, type InsertUser } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sum, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // User methods (keep existing for compatibility)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Vehicle methods
  getAllVehicles(): Promise<Vehicle[]>;
  getVehicle(id: string): Promise<VehicleWithTransactions | undefined>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: string, vehicle: Partial<InsertVehicle>): Promise<Vehicle | undefined>;
  deleteVehicle(id: string): Promise<boolean>;

  // Transaction methods
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionsByVehicle(vehicleId: string): Promise<Transaction[]>;
  getAllTransactions(): Promise<Transaction[]>;
  getTransactionsByDateRange(startDate: Date, endDate: Date): Promise<Transaction[]>;

  // Asset methods
  getAllAssets(): Promise<Asset[]>;
  getAsset(id: string): Promise<Asset | undefined>;
  createAsset(asset: InsertAsset): Promise<Asset>;
  updateAsset(id: string, asset: Partial<InsertAsset>): Promise<Asset | undefined>;
  deleteAsset(id: string): Promise<boolean>;

  // Report methods
  getVehicleProfit(vehicleId: string): Promise<{ income: number; expenses: number; profit: number }>;
  getOverallProfit(): Promise<{ income: number; expenses: number; profit: number }>;
  getPaymentModeStats(): Promise<{ cash: number; bank: number }>;
  getDashboardStats(): Promise<{
    totalVehicles: number;
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
    totalAssets: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return undefined; // Not implemented for this demo
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    throw new Error("User creation not implemented");
  }

  // Vehicle methods
  async getAllVehicles(): Promise<Vehicle[]> {
    return await db.select().from(vehicles).orderBy(desc(vehicles.createdAt));
  }

  async getVehicle(id: string): Promise<VehicleWithTransactions | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.id, id));
    if (!vehicle) return undefined;

    const vehicleTransactions = await db
      .select()
      .from(transactions)
      .where(eq(transactions.vehicleId, id))
      .orderBy(desc(transactions.date));

    return {
      ...vehicle,
      transactions: vehicleTransactions,
    };
  }

  async createVehicle(vehicle: InsertVehicle): Promise<Vehicle> {
    const [newVehicle] = await db
      .insert(vehicles)
      .values(vehicle)
      .returning();
    return newVehicle;
  }

  async updateVehicle(id: string, vehicle: Partial<InsertVehicle>): Promise<Vehicle | undefined> {
    const [updatedVehicle] = await db
      .update(vehicles)
      .set(vehicle)
      .where(eq(vehicles.id, id))
      .returning();
    return updatedVehicle || undefined;
  }

  async deleteVehicle(id: string): Promise<boolean> {
    const result = await db.delete(vehicles).where(eq(vehicles.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Transaction methods
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async getTransactionsByVehicle(vehicleId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.vehicleId, vehicleId))
      .orderBy(desc(transactions.date));
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .orderBy(desc(transactions.date));
  }

  async getTransactionsByDateRange(startDate: Date, endDate: Date): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(
        and(
          gte(transactions.date, startDate),
          lte(transactions.date, endDate)
        )
      )
      .orderBy(desc(transactions.date));
  }

  // Report methods
  async getVehicleProfit(vehicleId: string): Promise<{ income: number; expenses: number; profit: number }> {
    const incomeResult = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(and(eq(transactions.vehicleId, vehicleId), eq(transactions.type, 'income')));

    const expenseResult = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(and(eq(transactions.vehicleId, vehicleId), eq(transactions.type, 'expense')));

    const income = parseFloat(incomeResult[0]?.total || '0');
    const expenses = parseFloat(expenseResult[0]?.total || '0');
    const profit = income - expenses;

    return { income, expenses, profit };
  }

  async getOverallProfit(): Promise<{ income: number; expenses: number; profit: number }> {
    const incomeResult = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(eq(transactions.type, 'income'));

    const expenseResult = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(eq(transactions.type, 'expense'));

    const income = parseFloat(incomeResult[0]?.total || '0');
    const expenses = parseFloat(expenseResult[0]?.total || '0');
    const profit = income - expenses;

    return { income, expenses, profit };
  }

  // Asset methods
  async getAllAssets(): Promise<Asset[]> {
    return await db.select().from(assets).orderBy(desc(assets.createdAt));
  }

  async getAsset(id: string): Promise<Asset | undefined> {
    const [asset] = await db.select().from(assets).where(eq(assets.id, id));
    return asset || undefined;
  }

  async createAsset(asset: InsertAsset): Promise<Asset> {
    const [newAsset] = await db
      .insert(assets)
      .values(asset)
      .returning();
    return newAsset;
  }

  async updateAsset(id: string, asset: Partial<InsertAsset>): Promise<Asset | undefined> {
    const [updatedAsset] = await db
      .update(assets)
      .set(asset)
      .where(eq(assets.id, id))
      .returning();
    return updatedAsset || undefined;
  }

  async deleteAsset(id: string): Promise<boolean> {
    const result = await db.delete(assets).where(eq(assets.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getPaymentModeStats(): Promise<{ cash: number; bank: number }> {
    const cashResult = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(eq(transactions.paymentMode, 'cash'));

    const bankResult = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(eq(transactions.paymentMode, 'bank'));

    return {
      cash: parseFloat(cashResult[0]?.total || '0'),
      bank: parseFloat(bankResult[0]?.total || '0'),
    };
  }

  async getDashboardStats(): Promise<{
    totalVehicles: number;
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
    totalAssets: number;
  }> {
    const vehicleCount = await db.select({ count: sql<number>`count(*)` }).from(vehicles);
    const assetCount = await db.select({ count: sql<number>`count(*)` }).from(assets);
    
    const { income, expenses, profit } = await this.getOverallProfit();

    return {
      totalVehicles: vehicleCount[0]?.count || 0,
      totalIncome: income,
      totalExpenses: expenses,
      netProfit: profit,
      totalAssets: assetCount[0]?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();

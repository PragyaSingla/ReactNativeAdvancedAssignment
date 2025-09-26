import SQLite from 'react-native-sqlite-storage';

// Enable promise for SQLite
SQLite.enablePromise(true);

export interface Expense {
  id?: number;
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at?: string;
}

export interface CategorySummary {
  category: string;
  total: number;
  count: number;
  percentage: number;
}

class DatabaseService {
  private database: SQLite.SQLiteDatabase | null = null;

  // Default expense categories
  public readonly DEFAULT_CATEGORIES = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Healthcare',
    'Education',
    'Travel',
    'Personal Care',
    'Others'
  ];

  async initializeDatabase(): Promise<void> {
    try {
      console.log('Initializing database...');
      this.database = await SQLite.openDatabase({
        name: 'ExpenseTracker.db',
        location: 'default',
      });

      await this.createTables();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    const createExpensesTable = `
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;

    try {
      await this.database.executeSql(createExpensesTable);
      console.log('Expenses table created successfully');
    } catch (error) {
      console.error('Failed to create tables:', error);
      throw error;
    }
  }

  async addExpense(expense: Omit<Expense, 'id' | 'created_at'>): Promise<number> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    const query = `
      INSERT INTO expenses (amount, category, description, date)
      VALUES (?, ?, ?, ?);
    `;

    try {
      const result = await this.database.executeSql(query, [
        expense.amount,
        expense.category,
        expense.description || '',
        expense.date,
      ]);

      const insertId = result[0].insertId;
      console.log('Expense added with ID:', insertId);
      return insertId;
    } catch (error) {
      console.error('Failed to add expense:', error);
      throw error;
    }
  }

  async getExpenses(limit?: number): Promise<Expense[]> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    let query = 'SELECT * FROM expenses ORDER BY date DESC, created_at DESC';
    if (limit) {
      query += ` LIMIT ${limit}`;
    }

    try {
      const results = await this.database.executeSql(query);
      const expenses: Expense[] = [];

      for (let i = 0; i < results[0].rows.length; i++) {
        expenses.push(results[0].rows.item(i));
      }

      return expenses;
    } catch (error) {
      console.error('Failed to get expenses:', error);
      throw error;
    }
  }

  async getExpensesByDateRange(startDate: string, endDate: string): Promise<Expense[]> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    const query = `
      SELECT * FROM expenses 
      WHERE date BETWEEN ? AND ? 
      ORDER BY date DESC, created_at DESC
    `;

    try {
      const results = await this.database.executeSql(query, [startDate, endDate]);
      const expenses: Expense[] = [];

      for (let i = 0; i < results[0].rows.length; i++) {
        expenses.push(results[0].rows.item(i));
      }

      return expenses;
    } catch (error) {
      console.error('Failed to get expenses by date range:', error);
      throw error;
    }
  }

  async getCategorySummary(): Promise<CategorySummary[]> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    const query = `
      SELECT 
        category,
        SUM(amount) as total,
        COUNT(*) as count
      FROM expenses 
      GROUP BY category 
      ORDER BY total DESC
    `;

    try {
      const results = await this.database.executeSql(query);
      const categories: CategorySummary[] = [];
      let totalAmount = 0;

      // First pass: collect data and calculate total
      for (let i = 0; i < results[0].rows.length; i++) {
        const row = results[0].rows.item(i);
        totalAmount += row.total;
        categories.push({
          category: row.category,
          total: row.total,
          count: row.count,
          percentage: 0, // Will be calculated below
        });
      }

      // Second pass: calculate percentages
      categories.forEach(cat => {
        cat.percentage = totalAmount > 0 ? (cat.total / totalAmount) * 100 : 0;
      });

      return categories;
    } catch (error) {
      console.error('Failed to get category summary:', error);
      throw error;
    }
  }

  async deleteExpense(id: number): Promise<void> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    const query = 'DELETE FROM expenses WHERE id = ?';

    try {
      await this.database.executeSql(query, [id]);
      console.log('Expense deleted:', id);
    } catch (error) {
      console.error('Failed to delete expense:', error);
      throw error;
    }
  }

  async getTotalExpenses(): Promise<number> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    const query = 'SELECT SUM(amount) as total FROM expenses';

    try {
      const results = await this.database.executeSql(query);
      return results[0].rows.item(0).total || 0;
    } catch (error) {
      console.error('Failed to get total expenses:', error);
      throw error;
    }
  }

  async exportData(): Promise<string> {
    try {
      const expenses = await this.getExpenses();
      const categorySummary = await this.getCategorySummary();
      
      const exportData = {
        expenses,
        categorySummary,
        exportDate: new Date().toISOString(),
        version: '1.0'
      };

      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error('Failed to export data:', error);
      throw error;
    }
  }

  async importData(jsonData: string): Promise<number> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    try {
      const data = JSON.parse(jsonData);
      
      if (!data.expenses || !Array.isArray(data.expenses)) {
        throw new Error('Invalid backup format');
      }

      let importedCount = 0;

      for (const expense of data.expenses) {
        if (expense.amount && expense.category && expense.date) {
          await this.addExpense({
            amount: expense.amount,
            category: expense.category,
            description: expense.description || '',
            date: expense.date,
          });
          importedCount++;
        }
      }

      console.log(`Imported ${importedCount} expenses`);
      return importedCount;
    } catch (error) {
      console.error('Failed to import data:', error);
      throw error;
    }
  }

  async clearAllData(): Promise<void> {
    if (!this.database) {
      throw new Error('Database not initialized');
    }

    const query = 'DELETE FROM expenses';

    try {
      await this.database.executeSql(query);
      console.log('All expense data cleared');
    } catch (error) {
      console.error('Failed to clear data:', error);
      throw error;
    }
  }

  async closeDatabase(): Promise<void> {
    if (this.database) {
      try {
        await this.database.close();
        console.log('Database closed');
        this.database = null;
      } catch (error) {
        console.error('Failed to close database:', error);
      }
    }
  }
}

// Export singleton instance
export default new DatabaseService();
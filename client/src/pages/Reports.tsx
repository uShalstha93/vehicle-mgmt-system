import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { vehicleApi, reportApi, transactionApi } from '@/lib/api';

export default function Reports() {
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  const { data: vehicles = [] } = useQuery({
    queryKey: ['/api/vehicles'],
    queryFn: vehicleApi.getAll,
  });

  const { data: overallProfit } = useQuery({
    queryKey: ['/api/reports/overall'],
    queryFn: reportApi.getOverallProfit,
  });

  const { data: paymentModeData } = useQuery({
    queryKey: ['/api/reports/payment-modes'],
    queryFn: () => fetch('/api/reports/payment-modes').then(res => res.json()),
  });

  const { data: filteredTransactions = [] } = useQuery({
    queryKey: ['/api/transactions', startDate, endDate],
    queryFn: () => transactionApi.getByDateRange(startDate, endDate),
  });

  const formatCurrency = (amount: string | number) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(numAmount);
  };

  const exportToCsv = () => {
    const headers = ['Date', 'Vehicle', 'Type', 'Payment Mode', 'Description', 'Amount'];
    const csvContent = [
      headers.join(','),
      ...filteredTransactions.map((t: any) => {
        const vehicle = vehicles.find((v: any) => v.id === t.vehicleId);
        return [
          new Date(t.date).toLocaleDateString(),
          `"${vehicle ? `${vehicle.vehicleNumber} - ${vehicle.model}` : 'Unknown Vehicle'}"`,
          t.type,
          t.paymentMode || 'cash',
          `"${t.description}"`,
          t.amount
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `transactions_${startDate}_to_${endDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generatePdfReport = () => {
    // Simple PDF generation using window.print()
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const vehicle = vehicles.find((v: any) => v.id === '');
    const htmlContent = `
      <html>
        <head>
          <title>Vehicle Management Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .header { text-align: center; margin-bottom: 30px; }
            .summary { margin: 20px 0; padding: 20px; background-color: #f9f9f9; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Vehicle Management Report</h1>
            <p>Period: ${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}</p>
          </div>
          
          <div class="summary">
            <h2>Summary</h2>
            <p><strong>Total Income:</strong> ${formatCurrency(overallProfit?.income || 0)}</p>
            <p><strong>Total Expenses:</strong> ${formatCurrency(overallProfit?.expenses || 0)}</p>
            <p><strong>Net Profit:</strong> ${formatCurrency(overallProfit?.profit || 0)}</p>
            <p><strong>Total Transactions:</strong> ${filteredTransactions.length}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Vehicle</th>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${filteredTransactions.map((t: any) => {
                const vehicle = vehicles.find((v: any) => v.id === t.vehicleId);
                return `
                  <tr>
                    <td>${new Date(t.date).toLocaleDateString()}</td>
                    <td>${vehicle ? `${vehicle.vehicleNumber} - ${vehicle.model}` : 'Unknown Vehicle'}</td>
                    <td style="text-transform: capitalize;">${t.type}</td>
                    <td>${t.description}</td>
                    <td style="color: ${t.type === 'income' ? 'green' : 'red'};">
                      ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  // Calculate filtered period stats
  const periodStats = filteredTransactions.reduce(
    (acc: any, transaction: any) => {
      const amount = parseFloat(transaction.amount);
      if (transaction.type === 'income') {
        acc.income += amount;
      } else {
        acc.expenses += amount;
      }
      return acc;
    },
    { income: 0, expenses: 0 }
  );
  periodStats.profit = periodStats.income - periodStats.expenses;

  return (
    <Layout title="Reports">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-report-filters-title">Report Filters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      data-testid="input-start-date"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      data-testid="input-end-date"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <Button onClick={exportToCsv} variant="outline" data-testid="button-export-csv">
                      <i className="fas fa-download mr-2"></i>
                      Export CSV
                    </Button>
                    <Button onClick={generatePdfReport} variant="outline" data-testid="button-export-pdf">
                      <i className="fas fa-file-pdf mr-2"></i>
                      Export PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-overall-summary-title">Overall Summary</CardTitle>
                <p className="text-sm text-muted-foreground">All-time performance</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Income:</span>
                    <span className="font-medium text-green-600" data-testid="text-overall-income">
                      {formatCurrency(overallProfit?.income || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Expenses:</span>
                    <span className="font-medium text-red-600" data-testid="text-overall-expenses">
                      {formatCurrency(overallProfit?.expenses || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-4">
                    <span className="font-medium">Net Profit:</span>
                    <span className={`font-bold ${(overallProfit?.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid="text-overall-profit">
                      {formatCurrency(overallProfit?.profit || 0)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle data-testid="text-period-summary-title">Period Summary</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Period Income:</span>
                    <span className="font-medium text-green-600" data-testid="text-period-income">
                      {formatCurrency(periodStats.income)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Period Expenses:</span>
                    <span className="font-medium text-red-600" data-testid="text-period-expenses">
                      {formatCurrency(periodStats.expenses)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-4">
                    <span className="font-medium">Period Profit:</span>
                    <span className={`font-bold ${periodStats.profit >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid="text-period-profit">
                      {formatCurrency(periodStats.profit)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle data-testid="text-payment-mode-title">Payment Mode Breakdown</CardTitle>
                <p className="text-sm text-muted-foreground">Total by payment method</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <div className="flex items-center space-x-2">
                      <i className="fas fa-money-bill text-green-600"></i>
                      <span className="text-muted-foreground">Cash:</span>
                    </div>
                    <span className="font-medium text-foreground" data-testid="text-cash-total">
                      {formatCurrency(paymentModeData?.cash || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <div className="flex items-center space-x-2">
                      <i className="fas fa-university text-blue-600"></i>
                      <span className="text-muted-foreground">Bank:</span>
                    </div>
                    <span className="font-medium text-foreground" data-testid="text-bank-total">
                      {formatCurrency(paymentModeData?.bank || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-4">
                    <span className="font-medium">Total:</span>
                    <span className="font-bold text-foreground" data-testid="text-payment-mode-total">
                      {formatCurrency((paymentModeData?.cash || 0) + (paymentModeData?.bank || 0))}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle data-testid="text-detailed-report-title">Detailed Report</CardTitle>
              <p className="text-sm text-muted-foreground">
                Transactions from {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
              </p>
            </CardHeader>
            <CardContent>
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fas fa-chart-line text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground" data-testid="text-no-report-data">No transactions found for the selected date range.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.map((transaction: any) => {
                      const vehicle = vehicles.find((v: any) => v.id === transaction.vehicleId);
                      return (
                        <TableRow key={transaction.id} data-testid={`row-report-transaction-${transaction.id}`}>
                          <TableCell data-testid={`text-report-date-${transaction.id}`}>
                            {new Date(transaction.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell data-testid={`text-report-vehicle-${transaction.id}`}>
                            {vehicle ? `${vehicle.vehicleNumber} - ${vehicle.model}` : 'Unknown Vehicle'}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <div className={`h-3 w-3 rounded-full ${
                                transaction.type === 'income' ? 'bg-green-500' : 'bg-red-500'
                              }`}></div>
                              <span className="capitalize" data-testid={`text-report-type-${transaction.id}`}>
                                {transaction.type}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell data-testid={`text-report-description-${transaction.id}`}>
                            {transaction.description}
                          </TableCell>
                          <TableCell className="text-right">
                            <span className={`font-medium ${
                              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                            }`} data-testid={`text-report-amount-${transaction.id}`}>
                              {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

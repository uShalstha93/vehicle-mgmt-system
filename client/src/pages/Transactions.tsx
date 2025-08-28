import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import Layout from '@/components/Layout';
import TransactionForm from '@/components/TransactionForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { transactionApi, vehicleApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export default function Transactions() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const { toast } = useToast();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['/api/transactions'],
    queryFn: transactionApi.getAll,
  });

  const { data: vehicles = [] } = useQuery({
    queryKey: ['/api/vehicles'],
    queryFn: vehicleApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: transactionApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      setIsFormOpen(false);
      toast({
        title: "Success",
        description: "Transaction added successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add transaction",
        variant: "destructive",
      });
    },
  });

  const formatCurrency = (amount: string | number) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(numAmount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getVehicleInfo = (vehicleId: string) => {
    const vehicle = vehicles.find((v: any) => v.id === vehicleId);
    return vehicle ? `${vehicle.vehicleNumber} - ${vehicle.model}` : 'Unknown Vehicle';
  };

  const filteredTransactions = selectedVehicleId && selectedVehicleId !== 'all'
    ? transactions.filter((t: any) => t.vehicleId === selectedVehicleId)
    : transactions;

  if (isLoading) {
    return (
      <Layout title="Transactions">
        <div className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="animate-pulse">
              <div className="bg-card rounded-lg border border-border p-4">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-4 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Transactions">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-medium text-foreground" data-testid="text-transactions-count">
                Total: {filteredTransactions.length} transactions
              </h2>
              <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                <SelectTrigger className="w-64" data-testid="select-filter-vehicle">
                  <SelectValue placeholder="Filter by vehicle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Vehicles</SelectItem>
                  {vehicles.map((vehicle: any) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.vehicleNumber} - {vehicle.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => setIsFormOpen(true)} data-testid="button-add-transaction">
              <i className="fas fa-plus mr-2"></i>
              Add Transaction
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle data-testid="text-transactions-table-title">Transaction History</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fas fa-receipt text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground" data-testid="text-no-transactions">
                    {selectedVehicleId ? 'No transactions found for selected vehicle.' : 'No transactions found. Add your first transaction to get started.'}
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Payment Mode</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.map((transaction: any) => (
                      <TableRow key={transaction.id} data-testid={`row-transaction-${transaction.id}`}>
                        <TableCell data-testid={`text-transaction-date-${transaction.id}`}>
                          {formatDate(transaction.date)}
                        </TableCell>
                        <TableCell data-testid={`text-transaction-vehicle-${transaction.id}`}>
                          {getVehicleInfo(transaction.vehicleId)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div className={`h-3 w-3 rounded-full ${
                              transaction.type === 'income' ? 'bg-green-500' : 'bg-red-500'
                            }`}></div>
                            <span className="capitalize" data-testid={`text-transaction-type-${transaction.id}`}>
                              {transaction.type}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <i className={`fas ${transaction.paymentMode === 'cash' ? 'fa-money-bill' : 'fa-university'} text-muted-foreground`}></i>
                            <span className="capitalize" data-testid={`text-payment-mode-${transaction.id}`}>
                              {transaction.paymentMode}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell data-testid={`text-transaction-description-${transaction.id}`}>
                          {transaction.description}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={`font-medium ${
                            transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                          }`} data-testid={`text-transaction-amount-${transaction.id}`}>
                            {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <TransactionForm
            isOpen={isFormOpen}
            onClose={() => setIsFormOpen(false)}
            onSubmit={(data) => createMutation.mutate(data)}
            selectedVehicleId={selectedVehicleId}
          />
        </div>
      </div>
    </Layout>
  );
}

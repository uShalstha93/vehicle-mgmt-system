import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Layout from '@/components/Layout';
import StatsCards from '@/components/StatsCards';
import VehicleForm from '@/components/VehicleForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'wouter';
import { dashboardApi, vehicleApi, transactionApi } from '@/lib/api';
import { useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function Dashboard() {
  const [isVehicleFormOpen, setIsVehicleFormOpen] = useState(false);
  const { toast } = useToast();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/dashboard/stats'],
    queryFn: dashboardApi.getStats,
  });

  const { data: vehicles = [] } = useQuery({
    queryKey: ['/api/vehicles'],
    queryFn: vehicleApi.getAll,
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['/api/transactions'],
    queryFn: transactionApi.getAll,
  });

  const createVehicleMutation = useMutation({
    mutationFn: vehicleApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      setIsVehicleFormOpen(false);
      toast({
        title: "Success",
        description: "Vehicle created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create vehicle",
        variant: "destructive",
      });
    },
  });

  const recentVehicles = vehicles.slice(0, 3);
  const recentTransactions = transactions.slice(0, 3);

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'truck': return 'fas fa-truck';
      case 'motorcycle': return 'fas fa-motorcycle';
      default: return 'fas fa-car';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: string | number) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(numAmount);
  };

  if (statsLoading) {
    return (
      <Layout title="Dashboard">
        <div className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="animate-pulse">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-card rounded-lg border border-border p-5">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <div></div>
            <Button onClick={() => setIsVehicleFormOpen(true)} data-testid="button-add-vehicle">
              <i className="fas fa-plus mr-2"></i>
              Add Vehicle
            </Button>
          </div>

          {stats && <StatsCards stats={stats} />}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="border-b border-border">
                <CardTitle data-testid="text-recent-vehicles-title">Recent Vehicles</CardTitle>
                <p className="text-sm text-muted-foreground">Latest vehicles added to the system</p>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="flow-root">
                  <ul role="list" className="divide-y divide-border">
                    {recentVehicles.length === 0 ? (
                      <li className="py-4">
                        <p className="text-center text-muted-foreground" data-testid="text-no-recent-vehicles">No vehicles added yet</p>
                      </li>
                    ) : (
                      recentVehicles.map((vehicle: any) => (
                        <li key={vehicle.id} className="py-4" data-testid={`item-recent-vehicle-${vehicle.id}`}>
                          <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <i className={`${getVehicleIcon(vehicle.type)} text-primary`}></i>
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate" data-testid={`text-vehicle-number-${vehicle.id}`}>
                                {vehicle.vehicleNumber}
                              </p>
                              <p className="text-sm text-muted-foreground truncate" data-testid={`text-vehicle-model-${vehicle.id}`}>
                                {vehicle.model} {vehicle.year}
                              </p>
                            </div>
                            <div>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(vehicle.status)}`} data-testid={`badge-vehicle-status-${vehicle.id}`}>
                                {vehicle.status}
                              </span>
                            </div>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
                
                <div className="mt-4">
                  <Link href="/vehicles">
                    <a className="text-primary hover:text-primary/80 text-sm font-medium" data-testid="link-view-all-vehicles">
                      View all vehicles <i className="fas fa-arrow-right ml-1"></i>
                    </a>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-border">
                <CardTitle data-testid="text-recent-transactions-title">Recent Transactions</CardTitle>
                <p className="text-sm text-muted-foreground">Latest financial activity</p>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="flow-root">
                  <ul role="list" className="divide-y divide-border">
                    {recentTransactions.length === 0 ? (
                      <li className="py-4">
                        <p className="text-center text-muted-foreground" data-testid="text-no-recent-transactions">No transactions recorded yet</p>
                      </li>
                    ) : (
                      recentTransactions.map((transaction: any) => (
                        <li key={transaction.id} className="py-4" data-testid={`item-recent-transaction-${transaction.id}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="flex-shrink-0">
                                <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                                  transaction.type === 'income' ? 'bg-green-100' : 'bg-red-100'
                                }`}>
                                  <i className={`fas ${
                                    transaction.type === 'income' ? 'fa-arrow-up text-green-600' : 'fa-arrow-down text-red-600'
                                  } text-xs`}></i>
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground" data-testid={`text-transaction-description-${transaction.id}`}>
                                  {transaction.description}
                                </p>
                                <p className="text-sm text-muted-foreground" data-testid={`text-transaction-vehicle-${transaction.id}`}>
                                  Vehicle ID: {transaction.vehicleId}
                                </p>
                              </div>
                            </div>
                            <div className={`text-sm font-medium ${
                              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                            }`} data-testid={`text-transaction-amount-${transaction.id}`}>
                              {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                            </div>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
                
                <div className="mt-4">
                  <Link href="/transactions">
                    <a className="text-primary hover:text-primary/80 text-sm font-medium" data-testid="link-view-all-transactions">
                      View all transactions <i className="fas fa-arrow-right ml-1"></i>
                    </a>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          <VehicleForm
            isOpen={isVehicleFormOpen}
            onClose={() => setIsVehicleFormOpen(false)}
            onSubmit={(data) => createVehicleMutation.mutate(data)}
            title="Add New Vehicle"
          />
        </div>
      </div>
    </Layout>
  );
}

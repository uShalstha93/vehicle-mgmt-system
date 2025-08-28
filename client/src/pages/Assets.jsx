import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { insertAssetSchema } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

const assetApi = {
  getAll: () => fetch("/api/assets").then(res => res.json()),
  getById: (id) => fetch(`/api/assets/${id}`).then(res => res.json()),
  create: (data) => apiRequest("POST", "/api/assets", data).then(res => res.json()),
  update: (id, data) => apiRequest("PUT", `/api/assets/${id}`, data).then(res => res.json()),
  delete: (id) => apiRequest("DELETE", `/api/assets/${id}`).then(res => res.json()),
};

function AssetForm({ isOpen, onClose, onSubmit, initialData, title }) {
  const form = useForm({
    resolver: zodResolver(insertAssetSchema),
    defaultValues: {
      name: initialData?.name || '',
      type: initialData?.type || '',
      currentBalance: initialData?.currentBalance || '',
      description: initialData?.description || '',
    },
  });

  const handleSubmit = (data) => {
    onSubmit(data);
    form.reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="dialog-asset-form">
        <DialogHeader>
          <DialogTitle data-testid="text-asset-form-title">{title}</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Asset Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Cash Account, Bank Account, etc." {...field} data-testid="input-asset-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Asset Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-asset-type">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="bank_account">Bank Account</SelectItem>
                      <SelectItem value="investment">Investment</SelectItem>
                      <SelectItem value="property">Property</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="currentBalance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Balance</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.01" 
                      placeholder="0.00" 
                      {...field} 
                      data-testid="input-asset-balance"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Asset description..." {...field} data-testid="textarea-asset-description" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel-asset">
                Cancel
              </Button>
              <Button type="submit" data-testid="button-submit-asset">
                {initialData ? 'Update' : 'Add'} Asset
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function Assets() {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const { toast } = useToast();

  const { data: assets = [], isLoading } = useQuery({
    queryKey: ['/api/assets'],
    queryFn: assetApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: assetApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      setIsAddFormOpen(false);
      toast({
        title: "Success",
        description: "Asset created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create asset",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => assetApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      setIsEditFormOpen(false);
      setEditingAsset(null);
      toast({
        title: "Success",
        description: "Asset updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update asset",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: assetApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Success",
        description: "Asset deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete asset",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (asset) => {
    setEditingAsset(asset);
    setIsEditFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this asset?')) {
      deleteMutation.mutate(id);
    }
  };

  const formatCurrency = (amount) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(numAmount);
  };

  const getAssetIcon = (type) => {
    switch (type) {
      case 'cash': return 'fas fa-money-bill';
      case 'bank_account': return 'fas fa-university';
      case 'investment': return 'fas fa-chart-line';
      case 'property': return 'fas fa-home';
      default: return 'fas fa-wallet';
    }
  };

  const getTotalBalance = () => {
    return assets.reduce((total, asset) => total + parseFloat(asset.currentBalance || 0), 0);
  };

  if (isLoading) {
    return (
      <Layout title="Assets">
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
    <Layout title="Assets">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-medium text-foreground" data-testid="text-assets-count">
                Total Assets: {assets.length} | Total Value: {formatCurrency(getTotalBalance())}
              </h2>
            </div>
            <Button onClick={() => setIsAddFormOpen(true)} data-testid="button-add-asset">
              <i className="fas fa-plus mr-2"></i>
              Add Asset
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle data-testid="text-assets-table-title">Asset Management</CardTitle>
            </CardHeader>
            <CardContent>
              {assets.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fas fa-wallet text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground" data-testid="text-no-assets">No assets found. Add your first asset to get started.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assets.map((asset) => (
                      <TableRow key={asset.id} data-testid={`row-asset-${asset.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <i className={`${getAssetIcon(asset.type)} text-primary text-sm`}></i>
                              </div>
                            </div>
                            <div>
                              <p className="font-medium text-foreground" data-testid={`text-asset-name-${asset.id}`}>
                                {asset.name}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell data-testid={`text-asset-type-${asset.id}`}>
                          <span className="capitalize">{asset.type.replace('_', ' ')}</span>
                        </TableCell>
                        <TableCell data-testid={`text-asset-description-${asset.id}`}>
                          {asset.description || '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-medium text-foreground" data-testid={`text-asset-balance-${asset.id}`}>
                            {formatCurrency(asset.currentBalance)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(asset)}
                              data-testid={`button-edit-asset-${asset.id}`}
                            >
                              <i className="fas fa-edit mr-1"></i>
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(asset.id)}
                              className="text-red-600 hover:text-red-700"
                              data-testid={`button-delete-asset-${asset.id}`}
                            >
                              <i className="fas fa-trash mr-1"></i>
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <AssetForm
            isOpen={isAddFormOpen}
            onClose={() => setIsAddFormOpen(false)}
            onSubmit={(data) => createMutation.mutate(data)}
            title="Add New Asset"
          />

          <AssetForm
            isOpen={isEditFormOpen}
            onClose={() => {
              setIsEditFormOpen(false);
              setEditingAsset(null);
            }}
            onSubmit={(data) => updateMutation.mutate({ id: editingAsset.id, data })}
            initialData={editingAsset}
            title="Edit Asset"
          />
        </div>
      </div>
    </Layout>
  );
}
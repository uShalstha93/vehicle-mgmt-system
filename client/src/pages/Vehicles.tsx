import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import Layout from '@/components/Layout';
import VehicleForm from '@/components/VehicleForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { vehicleApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export default function Vehicles() {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  const { toast } = useToast();

  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ['/api/vehicles'],
    queryFn: vehicleApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: vehicleApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      setIsAddFormOpen(false);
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

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => vehicleApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      setIsEditFormOpen(false);
      setEditingVehicle(null);
      toast({
        title: "Success",
        description: "Vehicle updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update vehicle",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: vehicleApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Success",
        description: "Vehicle deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete vehicle",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (vehicle: any) => {
    setEditingVehicle(vehicle);
    setIsEditFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      deleteMutation.mutate(id);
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

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'truck': return 'fas fa-truck';
      case 'motorcycle': return 'fas fa-motorcycle';
      case 'van': return 'fas fa-van';
      default: return 'fas fa-car';
    }
  };

  if (isLoading) {
    return (
      <Layout title="Vehicles">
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
    <Layout title="Vehicles">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-medium text-foreground" data-testid="text-vehicles-count">
                Total: {vehicles.length} vehicles
              </h2>
            </div>
            <Button onClick={() => setIsAddFormOpen(true)} data-testid="button-add-vehicle">
              <i className="fas fa-plus mr-2"></i>
              Add Vehicle
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle data-testid="text-vehicles-table-title">Vehicle Management</CardTitle>
            </CardHeader>
            <CardContent>
              {vehicles.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fas fa-car text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground" data-testid="text-no-vehicles">No vehicles found. Add your first vehicle to get started.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vehicles.map((vehicle: any) => (
                      <TableRow key={vehicle.id} data-testid={`row-vehicle-${vehicle.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <i className={`${getVehicleIcon(vehicle.type)} text-primary text-sm`}></i>
                              </div>
                            </div>
                            <div>
                              <p className="font-medium text-foreground" data-testid={`text-vehicle-number-${vehicle.id}`}>
                                {vehicle.vehicleNumber}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell data-testid={`text-vehicle-type-${vehicle.id}`}>
                          <span className="capitalize">{vehicle.type}</span>
                        </TableCell>
                        <TableCell data-testid={`text-vehicle-model-${vehicle.id}`}>{vehicle.model}</TableCell>
                        <TableCell data-testid={`text-vehicle-year-${vehicle.id}`}>{vehicle.year}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(vehicle.status)}`} data-testid={`badge-vehicle-status-${vehicle.id}`}>
                            {vehicle.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(vehicle)}
                              data-testid={`button-edit-${vehicle.id}`}
                            >
                              <i className="fas fa-edit mr-1"></i>
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(vehicle.id)}
                              className="text-red-600 hover:text-red-700"
                              data-testid={`button-delete-${vehicle.id}`}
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

          <VehicleForm
            isOpen={isAddFormOpen}
            onClose={() => setIsAddFormOpen(false)}
            onSubmit={(data) => createMutation.mutate(data)}
            title="Add New Vehicle"
          />

          <VehicleForm
            isOpen={isEditFormOpen}
            onClose={() => {
              setIsEditFormOpen(false);
              setEditingVehicle(null);
            }}
            onSubmit={(data) => updateMutation.mutate({ id: editingVehicle.id, data })}
            initialData={editingVehicle}
            title="Edit Vehicle"
          />
        </div>
      </div>
    </Layout>
  );
}

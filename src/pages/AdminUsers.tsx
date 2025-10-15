import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { Shield, UserX, Users } from "lucide-react";

interface UserRole {
  user_id: string;
  role: string;
  user_email?: string;
}

const AdminUsers = () => {
  const [users, setUsers] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    
    try {
      // Get current session for authorization
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error("Nincs bejelentkezve");
        setLoading(false);
        return;
      }

      // Call the edge function to get users with roles
      const { data, error } = await supabase.functions.invoke('list-users', {
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error) {
        console.error("Error fetching users:", error);
        toast.error("Hiba történt a felhasználók betöltésekor");
        setLoading(false);
        return;
      }

      setUsers(data.users || []);
    } catch (error) {
      console.error("Error in loadUsers:", error);
      toast.error("Hiba történt a felhasználók betöltésekor");
    } finally {
      setLoading(false);
    }
  };

  const toggleAdminRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    
    const { error } = await supabase
      .from("user_roles")
      .update({ role: newRole })
      .eq("user_id", userId);

    if (error) {
      toast.error("Hiba történt a jogosultság módosítása során");
      return;
    }

    toast.success(`Jogosultság módosítva: ${newRole === "admin" ? "Admin" : "Felhasználó"}`);
    loadUsers();
  };

  const removeUser = async (userId: string) => {
    if (!confirm("Biztosan törölni szeretnéd ezt a felhasználót?")) return;

    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId);

    if (error) {
      toast.error("Hiba történt a törlés során");
      return;
    }

    toast.success("Felhasználó törölve!");
    loadUsers();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <p>Betöltés...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          <h2 className="text-xl font-semibold">Felhasználók kezelése</h2>
        </div>
      </div>

      {users.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">
            Még nincsenek felhasználók a rendszerben.
          </p>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Jogosultság</TableHead>
                <TableHead className="text-right">Műveletek</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.user_id}>
                  <TableCell className="font-medium">
                    {user.user_email}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded ${
                        user.role === "admin"
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {user.role === "admin" && <Shield className="w-3 h-3" />}
                      {user.role === "admin" ? "Admin" : "Felhasználó"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant={user.role === "admin" ? "secondary" : "default"}
                        size="sm"
                        onClick={() => toggleAdminRole(user.user_id, user.role)}
                      >
                        {user.role === "admin" ? "Admin jog elvétele" : "Admin jog adása"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeUser(user.user_id)}
                      >
                        <UserX className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
};

export default AdminUsers;

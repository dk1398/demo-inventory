'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Lock } from "lucide-react";

export const ChangePassword = () => {
  return <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                <CardTitle>Cambiar Contraseña</CardTitle>
              </div>
              <CardDescription>Actualiza tu contraseña de acceso</CardDescription>
            </CardHeader>
            <CardContent>
              <form 
            //   onSubmit={handlePasswordSubmit} 
              className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Contraseña Actual</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    // value={passwordData.currentPassword}
                    // onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    // required
                    // disabled={isLoadingPassword}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">Nueva Contraseña</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    // value={passwordData.newPassword}
                    // onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    // required
                    // disabled={isLoadingPassword}
                    minLength={6}
                  />
                  <p className="text-xs text-muted-foreground">Mínimo 6 caracteres</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar Nueva Contraseña</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    // value={passwordData.confirmPassword}
                    // onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    // required
                    // disabled={isLoadingPassword}
                    minLength={6}
                  />
                </div>

                <Separator />

                <div className="flex gap-2">
                  <Button type="submit" 
                //   disabled={isLoadingPassword}
                  >
                    {/* {isLoadingPassword ? "Actualizando..." : "Cambiar Contraseña"} */}
                    {"Cambiar Contraseña"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    // disabled={isLoadingPassword}
                    // onClick={() =>
                    //   setPasswordData({
                    //     currentPassword: "",
                    //     newPassword: "",
                    //     confirmPassword: "",
                    //   })
                    // }
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
}

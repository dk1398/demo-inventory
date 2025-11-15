"use client";

import { getAllProducts } from "@/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCartStore, useSaleNoteModalStore } from "@/store";
import {
  Barcode,
  Minus,
  Plus,
  Search,
  ShoppingCartIcon,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ProductSale } from "@/interface";
import { toast } from "sonner";

export const ShoppingCart = () => {
  const [searchOpen, setSearchOpen] = useState(false);

  const { cart, addToCart, removeFromCart, updateQuantity, clearCart } =
    useCartStore();

  const {isOpen} = useSaleNoteModalStore();

  const [products, setProducts] = useState<ProductSale[]>();

  useEffect(() => {
    const fetchCategories = async () => {
      const products = await getAllProducts();
      setProducts(products);
    };
    fetchCategories();
  }, [isOpen]);

  const [barcodeBuffer, setBarcodeBuffer] = useState("");
  const barcodeInputRef = useRef<HTMLInputElement>(null);

  const addProductByBarcode = (barcode: string) => {
    const product = products?.find((p) => p.barcode === barcode);
    if (!product) {
      toast.info("Producto no encontrado");
      return;
    }
    if (product?.stock === 0) {
      toast.error("El producto está agotado");
      return;
    }
    addToCart(product);
  };

  return (
    <div className="md:col-span-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCartIcon className="h-5 w-5" />
            Carrito de Compra
          </CardTitle>
          <CardDescription>
            Escanea el código de barras o busca productos para agregarlos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 mb-4">
            <div>
              <Label htmlFor="barcode-input">Código de Barras</Label>
              <div className="relative mt-2">
                <Barcode className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="barcode-input"
                  ref={barcodeInputRef}
                  value={barcodeBuffer}
                  onChange={(e) => setBarcodeBuffer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addProductByBarcode(barcodeBuffer);
                      setBarcodeBuffer("");
                    }
                  }}
                  className="pl-8"
                  placeholder="Escanea o escribe el código"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Presiona Enter o escanea con pistola USB
              </p>
            </div>

            <div>
              <Label htmlFor="product-search">Buscar Producto</Label>
              <Popover open={searchOpen} onOpenChange={setSearchOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={searchOpen}
                    className="w-full justify-between mt-2 bg-transparent"
                  >
                    <div className="flex items-center gap-2">
                      <Search className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        Selecciona un producto...
                      </span>
                    </div>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Buscar producto..." />
                    <CommandList>
                      <CommandEmpty>No se encontraron productos.</CommandEmpty>
                      <CommandGroup>
                        {products?.map((product) => (
                          <CommandItem
                            key={product.id}
                            value={product.name}
                            onSelect={() => {
                              addToCart(product);
                              setSearchOpen(false);
                            }}
                            disabled={product.stock === 0}
                          >
                            <div className="flex flex-col gap-1 flex-1">
                              <div className="font-medium">{product.name}</div>
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span className="font-mono">
                                  {product.barcode}
                                </span>
                                <span className="font-semibold text-foreground">
                                  ${product.salePrice.toFixed(2)}
                                </span>
                              </div>
                              <Badge
                                variant="secondary"
                                className="w-fit text-xs"
                              >
                                Stock: {product.stock}
                              </Badge>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground mt-1">
                Busca por nombre o código
              </p>
            </div>
          </div>

          <Separator className="my-4" />

          {cart.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCartIcon className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                El carrito está vacío
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Escanea un producto para comenzar
              </p>
            </div>
          ) : (
            <>
              <div className="hidden md:block rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead>Subtotal</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cart.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-xs text-muted-foreground font-mono">
                              {item.barcode}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>${item.salePrice.toFixed(2)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 bg-transparent"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 bg-transparent"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold">
                          ${(item.salePrice * item.quantity).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="md:hidden space-y-3">
                {cart.map((item) => (
                  <Card key={item.id} className="p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{item.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">
                          {item.barcode}
                        </div>
                        <div className="text-sm font-semibold mt-1">
                          ${item.salePrice.toFixed(2)}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600"
                        onClick={() => removeFromCart(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 bg-transparent"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 bg-transparent"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="text-sm font-semibold">
                        ${(item.salePrice * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="mt-4">
                <Button
                  variant="outline"
                  onClick={clearCart}
                  className="w-full bg-transparent"
                >
                  Limpiar Carrito
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

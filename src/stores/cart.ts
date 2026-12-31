import { defineStore } from "pinia";

export interface CartItem {
  productId: string;
  quantity: number;
}

export const useCartStore = defineStore("cart", {
  state: () => ({
    carts: [] as CartItem[],
  }),
  getters: {
    totalQuantity: (state) => state.carts.reduce((sum, item) => sum + item.quantity, 0),
  },
  actions: {
    initCart() {
      try {
        this.carts = JSON.parse(localStorage.getItem("cart") || "[]");
      } catch {
        this.carts = [];
      }
    },
    addToCart(productId: string, quantity = 1) {
      const item = this.carts.find((i) => i.productId === productId);
      if (item) {
        item.quantity += quantity;
      } else {
        this.carts.push({ productId, quantity });
      }
      localStorage.setItem("cart", JSON.stringify(this.carts));
    },
    updateQuantity(productId: string, quantity: number) {
      if (quantity <= 0) {
        this.removeFromCart(productId);
        return;
      }
      const item = this.carts.find((i) => i.productId === productId);
      if (item) {
        item.quantity = quantity;
        localStorage.setItem("cart", JSON.stringify(this.carts));
      }
    },
    removeFromCart(productId: string) {
      this.carts = this.carts.filter((item) => item.productId !== productId);
      localStorage.setItem("cart", JSON.stringify(this.carts));
    },
    clearCart() {
      this.carts = [];
      localStorage.setItem("cart", JSON.stringify(this.carts));
    },
  },
});

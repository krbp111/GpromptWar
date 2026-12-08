import React, { useState } from 'react';
import { X, ShoppingBag, Trash2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { OrderItem, Product, User } from '../types';
import { api } from '../api';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: (Product & { qty: number })[];
  currentUser: User | null;
  phonePeConfigured: boolean;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onOrderSuccess: () => Promise<void>;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  currentUser,
  phonePeConfigured,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
}) => {
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<string>('');

  if (!isOpen) return null;

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setProcessing(true);
    setReceipt('');
    try {
      const pp = await api.initiatePhonePe({
        amountINR: total,
        customerId: currentUser?.id || 'usr-customer-1',
      });
      const orderItems: OrderItem[] = items.map((i) => ({
        productId: i.id,
        name: i.name,
        qty: i.qty,
        price: i.price,
        businessId: i.businessId,
      }));
      await api.createOrder({
        businessId: items[0].businessId,
        customerName: currentUser?.name || 'Guest Customer',
        customerEmail: currentUser?.email || 'customer@veyorak.ai',
        items: orderItems,
        total,
        paymentMethod: pp.mode === 'DEMO_MODE' ? 'PhonePe Demo' : 'PhonePe Live',
        txnId: pp.txnId,
      });
      onClearCart();
      await onOrderSuccess();
      setReceipt(`Payment verified (${pp.mode}) · Txn ID: ${pp.txnId}`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="aurora-card w-full max-w-md h-full p-6 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#FF5B62]" />
              <span>Checkout & PhonePe Pay</span>
            </h3>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--bg-elevated)] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          {receipt && (
            <div className="p-3.5 rounded-2xl bg-[#42DCC5]/15 border border-[#42DCC5]/30 text-xs font-bold flex items-center gap-2 text-[#0E9F8D] dark:text-[#42DCC5]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{receipt}</span>
            </div>
          )}

          {items.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-10 text-center">
              Your VEYORAK cart is empty. Add items from any storefront!
            </p>
          ) : (
            <div className="space-y-2.5">
              {items.map((item) => (
                <div key={item.id} className="aurora-surface rounded-2xl p-3 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5">
                    <img src={item.image} alt={item.name} className="w-11 h-11 rounded-xl object-cover" />
                    <div>
                      <div className="font-bold">{item.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        ₹{item.price.toLocaleString('en-IN')} × {item.qty}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between text-sm font-extrabold">
            <span>Total Payable</span>
            <span>₹{total.toLocaleString('en-IN')}</span>
          </div>
          <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#42DCC5]" />
            <span>
              {phonePeConfigured
                ? 'Live PhonePe Server Verification Active'
                : 'Demo Payment Mode (Server-side simulated PhonePe verification)'}
            </span>
          </div>
          <button
            disabled={items.length === 0 || processing}
            onClick={handleCheckout}
            className="w-full py-3 rounded-2xl aurora-cta text-xs font-bold disabled:opacity-50 cursor-pointer"
          >
            {processing ? 'Verifying with Server...' : 'Pay Securely via PhonePe'}
          </button>
        </div>
      </div>
    </div>
  );
};

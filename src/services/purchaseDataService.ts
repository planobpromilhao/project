import { PurchaseData } from '../types/ticket';

class PurchaseDataService {
  private static STORAGE_KEY = 'ticketmaster_purchase_data';

  // Salvar dados da compra no localStorage
  static savePurchaseData(data: PurchaseData): void {
    try {
      const purchaseData = {
        ...data,
        timestamp: Date.now(),
        id: `purchase_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(purchaseData));
    } catch (error) {
    }
  }

  // Recuperar dados da compra do localStorage
  static getPurchaseData(): (PurchaseData & { timestamp: number; id: string }) | null {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  // Limpar dados da compra após finalização
  static clearPurchaseData(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
    }
  }

  // Atualizar dados específicos da compra
  static updatePurchaseData(updates: Partial<PurchaseData>): void {
    try {
      const currentData = this.getPurchaseData();
      if (currentData) {
        const updatedData = {
          ...currentData,
          ...updates,
          timestamp: Date.now()
        };
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedData));
      }
    } catch (error) {
    }
  }

  // Verificar se existem dados de compra salvos
  static hasPurchaseData(): boolean {
    return this.getPurchaseData() !== null;
  }
}

export default PurchaseDataService;
import DefaultForm from "../components/forms/DefaultForm";
import ProductForm from "../pages/Products/ProductForm";
import UserFrom from "../pages/Users/UserForm";
import CustomerForm from "../pages/Customers/CustomerForm";
import SupplierForm from "../pages/Suppliers/SupplierForm";
import InvoiceFrom from "../pages/Invoices/InvoiceForm";
import ExpenseForm from "../pages/Expenses/ExpenseForm";
import CashVoucherForm from "../pages/CashVouchers/CashVoucherForm";
import PurchaseForm from "../pages/Purchases/PurchaseForm";
import StockAdjustmentForm from "../pages/Stock/StockAdjustmentForm";
import PaymentForm from "../pages/Payments/PaymentForm";
import SupplierPaymentForm from "../pages/Payments/SupplierPaymentForm";
import ShipmentForm from "../pages/Shipping/ShippingForm";
import BookingFrom from "../pages/Booking/BookingForm";
import ConsignerForm from "../pages/Consigners/ConsignerForm";
import ConsigneeForm from "../pages/Consignees/ConsigneeForm";
import IncomingForm from "../pages/Incoming/IncomingForm";
import BranchForm from "../pages/Branchs/BranchForm";
// import PaymentsForm from "./PaymentsForm";

const formMap = {
  products: ProductForm,
  users: UserFrom,
  customers: CustomerForm,
  suppliers: SupplierForm,
  invoices: InvoiceFrom,
  expenses: ExpenseForm,
  "cash-vouchers": CashVoucherForm,
  purchases: PurchaseForm,
  "stock-adjustments": StockAdjustmentForm,
  payments: PaymentForm,
  "supplier-payments": SupplierPaymentForm,
  shipments:ShipmentForm,
  bookings:BookingFrom,
  incomings: IncomingForm,
  consigners: ConsignerForm,
  consignees: ConsigneeForm,
  branches: BranchForm,
  // payments: PaymentsForm,
};

export const getFormComponent = (module) => {
  return formMap[module] || DefaultForm;
};

export default formMap;
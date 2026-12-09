import React from "react";
import { createBrowserRouter,Navigate,Outlet } from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";
import Dashboard from "../pages/Dashboard/Dashboard";
import ProductsList from "../pages/Dashboard/ProductsList";
import CustomersList from "../pages/Customers/CustomerList";
import UserList from "../pages/Users/UserList.jsx";
import NotFound from "../pages/NotFound";
import InvoicesList from "../pages/InvoicesList/InvoicesList";
import SupplierList from "../pages/Suppliers/SupplierList.jsx";

import StockList from "../pages/Stock/StockList.jsx";
import ExpenseList from "../pages/Expenses/ExpenseList.jsx";
import PaymentsList from "../pages/Payments/PaymentsList.jsx";
import PaymentReceivedList from "../pages/Payments/PaymentReceivedList.jsx";
import CashVoucherList from "../pages/CashVouchers/CashVoucherList.jsx";
import PurchaseList from "../pages/Purchases/PurchaseList.jsx";

import CustomerLedgerView from "../pages/Ledgers/CustomerLedgerView.jsx";
import SupplierLedgerView from "../pages/Ledgers/SupplierLedgerView.jsx";
import CashBankLedgerView from "../pages/Ledgers/CashBankLedgerView.jsx";
import LedgersList from "../pages/Ledgers/LedgersList.jsx";
import SupplierPaymentList from "../pages/Payments/SupplierPaymentList.jsx";
import CompanyActivityLedger from "../pages/Ledgers/CompanyActivityLedger.jsx";
import PagesList from "../pages/Reports/Pages.jsx";
import ReportsPage from "../pages/Reports/ReportsList.jsx";
import GstSummaryList from "../pages/Reports/GstSummaryList.jsx";
import BalanceSheetList from "../pages/Reports/BalanceSheetList.jsx";
import ProfitLossList from "../pages/Reports/ProfitLossList.jsx";
import BalancesSummaryList from "../pages/Reports/BalancesSummaryList.jsx";
import InvoiceView from "../pages/Invoices/InvoiceView.jsx";
import Login from "../pages/Login.jsx";
import GstReturns from "../pages/Reports/GstReturns.jsx";
import Gstr1B2C from "../pages/Reports/Gstr1B2C.jsx";
import HsnOutwardSummary from "../pages/Reports/HsnOutwardSummary.jsx";
import DocumentsIssued from "../pages/Reports/DocumentsIssued.jsx";
import ProductSalesReport from "../pages/Reports/ProductSalesReport.jsx";
import Gstr1B2B from "../pages/Reports/Gstr1B2B.jsx";
import NotificationsList from "../pages/Admin/NotificationsList.jsx";
import Settings from "../pages/Admin/Settings.jsx";
import EditProfileForm from "../pages/Admin/Editprofileform.jsx";
import Profile from "../pages/Admin/Profile.jsx";
import ImportData from "../pages/Admin/ImportData.jsx";
import PurchaseView from "../pages/Purchases/PurchaseView.jsx";
import ShippingList from "../pages/Shipping/ShippingList.jsx";
import ProfilePage from "../pages/Profile/Profilepage.jsx";
//import LedgersList from "../pages/Ledgers/LedgersList.jsx";
import ConsignmentForm from "../pages/Booking/ConsignmentForm.jsx";
import BookingForm from "../pages/Booking/BookingForm.jsx";
import BookingList from "../pages/Booking/BookingList.jsx";

import ConsignersList from "../pages/Consigners/ConsignerList.jsx";
import ConsigneesList from "../pages/Consignees/ConsigneeList.jsx";
import ConsignerList from "../pages/Consigners/ConsignerList.jsx";
import IncomingList from "../pages/Incoming/IncomingList.jsx";
import BranchList from "../pages/Branchs/BranchList.jsx";


function ProtectedRoute() {
  const profile = localStorage.getItem("profile");
  return profile ? <Outlet /> : <Navigate to="/" replace />;
}


const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
  },
 {
    element: <ProtectedRoute />,
    children: [
  {
    element: <AdminLayout />,
    children: [
      {
        //index: true,
        path :"/admin",
        element: <Dashboard />,
      },
      {
        path: "admin",
        element: <Dashboard />,
      },

      {
        path: "dashboard",
        element: <Dashboard />,
      },

      {
        path: "/admin/posts",
        element: <StockList />,
      },

      {
        path: "/admin/categories",
        element: <StockList />,
      },

      {
        path: "/admin/pages",
        element: <StockList />,
      },

      {
        path: "/admin/magazines",
        element: <StockList />,
      },

      {
        path: "/admin/stock",
        element: <StockList />,
      },
      
      {
        path: "/admin/customers",
        element: <CustomersList />,
      },
      {
        path: "/admin/consigners",
        element: <ConsignersList />,
      },
      {
        path: "/admin/consignees",
        element: <ConsigneesList />,
      },
      {
        path: "/admin/branches",
        element: <BranchList />,
      },
      {
        path: "/admin/users",
        element: <UserList/>,
      },

      {
        path: "/admin/suppliers",
        element: <SupplierList />,
      },

      {
        path: "/admin/products",
        element: <ProductsList />,
      },

      {
        path: "/admin/invoices",
        element: <InvoicesList />,
      },
      { path: "admin/invoice/:id", element: <InvoiceView /> },
      { path: "admin/purchase/:id", element: <PurchaseView />},
      {
        path: "/admin/purchases",
        element: <PurchaseList />,
      },
      {
        path: "/admin/payments",
        element: <PaymentsList/>,
      },
      {
        path: "/admin/payment-received",
        element: <PaymentReceivedList />,
      },
      {
        path: "/admin/supplier-payments",
        element: <SupplierPaymentList />,
      },
      {
        path: "/admin/expenses",
        element: <ExpenseList />,
      },

      {
        path: "/admin/cash-vouchers",
        element: <CashVoucherList />,
      },

      // {
      //   path: "/admin/ledgers",
      //   element: <LedgersList />,
      // },
      {
        path: "/admin/ledgers/company",
        element: <CompanyActivityLedger />,
      },
      {
        path: "/admin/ledgers/customers/:id",
        element: <CustomerLedgerView />,
      },

      {
        path: "/admin/ledgers/suppliers/:id",
        element: <SupplierLedgerView />,
      },

      {
        path: "/admin/ledgers/cash",
        element: <CashBankLedgerView type="cash" />,
      },
      {
        path: "/admin/ConsignmentForm",
        element: <ConsignmentForm/>,
      },
      {
        path: "/admin/BookingForm",
        element: <BookingForm/>,
      },
      // { path: "admin/booking/:id", element: <ConsignmentView/> },
      {
        path: "/admin/bookings",
        element: <BookingList />,
      },
      {
        path: "/admin/incoming",
        element: <IncomingList/>,
      },
      {
        path: "/admin/ledgers/bank",
        element: <CashBankLedgerView type="bank" />,
      },
      {
        path: "/admin/ledgers",
        element: <LedgersList/>,
      },
       {
        path: "/admin/reports",
        element: <ReportsPage/>,
      },
      {
  path: "/admin/reports/gst-summary",
  element: <GstSummaryList />,
},
{
  path: "/admin/reports/gst-returns",
  element: <GstReturns/>,
},

{
  path: "admin/reports/gst-returns/b2b",
  element: <Gstr1B2B/>,
},{
  path: "admin/reports/gst-returns/b2c",
  element: <Gstr1B2C/>,
},
{
  path: "admin/reports/gst-returns/hsn-summary",
  element: <HsnOutwardSummary/>,
},
{
  path: "admin/reports/gst-returns/documents-issued",
  element: <DocumentsIssued />,
},
{
  path: "admin/reports/product-sales",
  element: <ProductSalesReport />,
},

{
  path: "/admin/reports/balances-summary",
  element: <BalancesSummaryList />,
},
{
  path: "/admin/reports/balance-sheet",
  element: <BalanceSheetList/>
},
{
  path: "/admin/reports/profit-and-loss",
  element: <ProfitLossList />,
},
{ path: "/admin/edit-profile", element: <EditProfileForm /> },
{ path: "/admin/profile", element: <Profile /> },
{ path: "/admin/profilepage", element: <ProfilePage /> },
{
  path: "/admin/settings",
  element: <Settings />,
},
{
  path: "/admin/settings/import",
  element: <ImportData />,
},
{path:"/admin/shipments", element: <ShippingList/>},
{ path: "/admin/notifications", element: <NotificationsList /> },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]
 }, 

]);

export default router;
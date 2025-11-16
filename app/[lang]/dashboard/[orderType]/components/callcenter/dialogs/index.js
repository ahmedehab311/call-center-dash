import { lazy } from 'react';

export const NewUserDialog = lazy(() => import("./user/NewUserDialog"));
export const LastOrdersDialog = lazy(() => import("./user/LastOrdersDialog"));
export const EditUserDialog = lazy(() => import("./user/EditUserDiaolg"));

export { default as CreateOrderDialog } from "./order/CreateOrderDialog";

export { default as ItemDialog } from "./item/ItemDialog";

export { default as NewAddressDialog } from "./address/NewAddressDialog";
export { default as EditAddressDialog } from "./address/EditAddressDiaolg";
export { default as DeleteAddressAlert } from "./address/DeleteAddressAlert";

// export { default as ItemDialog } from "./ItemDialog";

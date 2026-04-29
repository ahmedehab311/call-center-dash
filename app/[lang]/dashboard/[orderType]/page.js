"use client";
import React from "react";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useTheme } from "next-themes";
import Select from "react-select";
import { Label } from "@radix-ui/react-label";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Search } from "lucide-react";
import { selectStyles } from "@/lib/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { v4 as uuidv4 } from "uuid";
import {
  fetchRestaurantsList,
  fetchBranches,
  fetchMenu,
  fetchViewItem,
  fetchTax,
  fetchorderSource,
} from "./apICallCenter/ApisCallCenter";
import { toast } from "react-hot-toast";
import {
  updateUserData,
  fetchAreas,
  deleteAddress,
  createOrder,
  fetchUserByPhone,
} from "./apICallCenter/apisUser";
import { BASE_URL } from "@/api/BaseUrl";
import { z } from "zod";
import { useForm, Controller, set, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FaChevronDown, FaChevronUp, FaSpinner } from "react-icons/fa";
import { FaHistory } from "react-icons/fa";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { FaMinus, FaPlus } from "react-icons/fa";
import { UserPlus } from "lucide-react";
import { FaUserPlus } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import { Admin } from "@/components/icons/index";
import { Textarea } from "@/components/ui/textarea";
import { useSidebar } from "@/store/index";
import { useSubdomin } from "@/provider/SubdomainContext";
// import DialogItemForMenu from "./components/DialogItemForMenu";

import { notFound, useRouter, usePathname, useSearchParams } from "next/navigation";
import { useThemeColor } from "@/hooks/useThemeColor";
import placeholderImg from "./fsr-placeholder.webp"
import InfiniteScroll from "react-infinite-scroll-component";
import { CardItem } from "./CardItem";
import RestaurantChangeAlert from "../../components/aletrs/RestaurantChangeAlert";
import ShowAlertBranchAlert from "../../components/aletrs/ShowAlertBranchAlert";
import DeleteItemFromCartAlert from "../../components/aletrs/DeleteItemFromCartAlert";
import CancelOrderAlertWithVoid from "../../components/aletrs/CancelOrderAlertWithVoid"
import { useSession } from "@/provider/SessionContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import StatusHandler from "@/lib/StatusHandler";
import { useVoidOrder } from "@/hooks/useVoidOrder";
import LastOrdersDialog from "./components/callcenter/dialogs/user/LastOrdersDialog";
import { useAuth } from "@/provider/TokenContext";
import {
  NewUserDialog,
  EditUserDialog,
  NewAddressDialog,
  EditAddressDialog,
  DeleteAddressAlert,
  CreateOrderDialog,
  ItemDialog
} from "./components/callcenter/dialogs/index";
import { Suspense } from 'react';
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import CancelOrderAlertWithoutVoid from "../../components/aletrs/CancelOrderAlertwithoutVoid";
const editUserDataSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters long"),
  phone: z.string().regex(/^\d{1,15}$/, "Invalid phone number"),
  phone2: z
    .string()
    .optional()
    .refine((val) => val === "" || /^\d{1,15}$/.test(val), {
      message: "Invalid phone number",
    }),

  email: z
    .string()
    .optional()
    .refine((val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Invalid email address",
    }),
  // note: z.string().optional(),
  note: z.union([z.string(), z.number()]).optional(),
});

const createOrderSchema = z.object({
  ordertype: z.number({ required_error: "Order type is required" }),
  ordersource: z.string().optional(),
  orderpayment: z.number().optional(),
  orderstatus: z.number({ required_error: "Order Status is required" }),
  branches: z.number().optional(),
  startDate: z.string().optional(),
  startTime: z.string().optional(),
  insertcoupon: z.string().optional(),
  insertpoints: z.number().optional(),
  discountValue: z.preprocess(
    (val) =>
      val === "" || val === null || val === undefined
        ? undefined
        : Number(val),
    z.number().optional()
  ),
  discountPercentage: z.preprocess(
    (val) =>
      val === "" || val === null || val === undefined
        ? undefined
        : Number(val),
    z.number().optional()
  ),
  notes: z.string().optional(),
});

function CreateOrder({ params }) {
  const { orderType } = params;
  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    setValue: setValueEdit,
    setFocus: setFocusEdit,
    formState: { errors: errorsEdit },
  } = useForm({ resolver: zodResolver(editUserDataSchema), mode: "onSubmit" });
  const {
    control: controlCreateOrder,
    register: registerCreateOrder,
    handleSubmit: handleCreateOrder,
    setValue: setValueCreateOrder,
    getValues: getValueCreateOrder,
    reset: resetCreateOrder,
    setFocus: setFocusCreateOrder,
    formState: { errors: errorsCreateOrder },
  } = useForm({
    resolver: zodResolver(createOrderSchema),
    mode: "onSubmit",
    defaultValues: {
      orderpayment: 1,
      ordersource: "",
      discountValue: "",
      discountPercentage: "",
      notes: "",
    },
  });
  const language = localStorage.getItem("language") || "en";
  const { apiBaseUrl, subdomain } = useSubdomin();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const autoPhoneRef = useRef(null);
  const didAutoSearchRef = useRef(false);

  const { theme, color, setColor } = useThemeColor();
  const { handleInvalidToken } = useSession();
  const isOnline = useOnlineStatus();
  const [wasOffline, setWasOffline] = useState(false);
  const setCollapsed = useSidebar((state) => state.setCollapsed);
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState("");
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(1);
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [selectedBranchIdCreateOrder, setSelectedBranchIdCreateOrder] =
    useState(null);
  const [SelectedBranchPriceist, setSelectedBranchPriceList] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const { token } = useAuth();
  // api restaurants select
  const {
    data: dataRestaurants,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["RestaurantsList", apiBaseUrl],
    queryFn: () => fetchRestaurantsList(token, apiBaseUrl),
    enabled: !!token,
    retry: false,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    refetchOnMount: false

  });
  const {
    data: branches,
    isLoadingBranchs,
    errorBranchs,
    refetch: refetchBranches,
  } = useQuery(
    {
      queryKey: ["BranchesList", selectedRestaurantId, selectedAddress?.area, apiBaseUrl],
      queryFn: () =>
        fetchBranches(
          selectedRestaurantId,
          selectedAddress?.area,
          token,
          apiBaseUrl
        ),
      enabled: !!selectedRestaurantId && !!token,
      retry: false,
      refetchOnReconnect: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false
    }
  );
  const {
    data: areas,
    isLoadingAreas,
    errorAreas,
  } = useQuery({
    queryKey: ["AreasList", apiBaseUrl],
    queryFn: () => fetchAreas(apiBaseUrl),
    retry: false,
    refetchOnReconnect: true, refetchOnWindowFocus: false,
    refetchOnMount: false
  });

  const {
    data: orderSource,
    isLoadingorderSource,
    errororderSource,
  } = useQuery({
    queryKey: ["OrderSourceeList", selectedRestaurantId],
    queryFn: () => fetchorderSource(selectedRestaurantId, token, apiBaseUrl),
    enabled: !!token,
    retry: false,
    refetchOnReconnect: true, refetchOnWindowFocus: false,
    refetchOnMount: false
  });
  const {
    data: Tax,
    isLoadingTax,
    errosTax,
  } = useQuery({
    queryKey: ["TaxList", apiBaseUrl],
    queryFn: () => fetchTax(apiBaseUrl),
    retry: false,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    refetchOnMount: false
  });

  const {
    data: menu,
    isLoading: isLoadingMenu,
    error: errorMenu,
    refetch: refetchMenu,
  } = useQuery({
    queryKey: ["menuList", selectedRestaurantId, SelectedBranchPriceist, apiBaseUrl],
    queryFn: () =>
      fetchMenu(
        selectedRestaurantId,
        SelectedBranchPriceist,
        token,
        apiBaseUrl
      ),
    enabled: !!selectedRestaurantId && !!SelectedBranchPriceist && !!token,
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    keepPreviousData: true,
    retry: false,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    refetchOnMount: false
  });

  const sections = menu?.sections?.length > 0
    ? [{ id: "all", name_en: "All", name_ar: "الكل" }, ...menu.sections]
    : [];

  const items =
    menu?.sections?.flatMap((section) =>
      section.items_and_offer.map((item) => ({
        id: item.id,
        name_en: item.name_en,
        name_ar: item.name_ar,
        price: item.sizes?.[0]?.prices?.[0]?.price,
        section: section.id,
        image: item.image?.startsWith("http")
          ? item.image
          : `${BASE_URL}/${subdomain}/${item.image}`,
      }))
    ) || [];


  const [errorSearchUser, setErrorSearchUser] = useState("");
  // console.log("errorSearchUser", errorSearchUser);


  const [search, setSearch] = useState("");
  const {
    data: selectedUser,
    isLoading: isLoadingUserDataForSerach,
    isFetching: isFetchingUserDataForSerach,
    error: errorUserDataForSearch,
    refetch,
  } = useQuery({
    queryKey: ["userSearch", search, apiBaseUrl],
    queryFn: () => fetchUserByPhone(search.trim(), token, apiBaseUrl),
    enabled: false,
    cacheTime: 0,
    staleTime: 0,
    keepPreviousData: false,
    retry: false,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    onSuccess: (result) => {
      if (!result?.success) {
        setAllUserData(null);
        setErrorSearchUser(result?.message || "No user found");
      } else {
        setAllUserData(result?.data);
        setErrorSearchUser("");
      }
    },
    onError: (error) => {
      setAllUserData(null);
      setErrorSearchUser("Error fetching user data");
      console.error("Error fetching user:", error);
    },
  });

  const [activeSection, setActiveSection] = useState("all");
  const [counter, setCounter] = useState(1);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openEditAddressDialog, setOpenEditAddressDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [restaurantsSelect, setRestaurantsSelect] = useState([]);
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [isNewAddressDialogOpen, setIsNewAddressDialogOpen] = useState(false);
  const [createOrderDialogOpen, setCreateOrderDialogOpen] = useState(false);
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);
  const [iSLastOrderDialogOpen, setLastOrderDialogOpen] = useState(false);
  const [isOpen, setIsOpen] = useState({});
  const [openGroups, setOpenGroups] = useState({});
  const [isItemLoading, setIsItemLoading] = useState(false);
  const [isOpenMainExtra, setIsOpenMainExtra] = useState(true);
  const [massegeNotSerachPhone, setMassegeNotSerachPhone] = useState(null);
  const [isOpenMainOption, setIsOpenMainOption] = useState(true);
  const [massegeNotSelectedBranch, setMassegeNotSelectedBranch] =
    useState(null);
  const [massegeInvaildToken, setMassegeInvaildToken] = useState(null);
  const [isBranchManuallySelected, setIsBranchManuallySelected] =
    useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState(null);
  const [showUserWarningDialog, setShowUserWarningDialog] = useState(false);
  const [showBranchWarningDialog, setShowBranchWarningDialog] = useState(false);
  const [sessionExpiredDialog, setSessionExpiredDialog] = useState(false);
  const [totalOptionPrices, setTotalOptionPrices] = useState(0);
  const [totalExtrasPrices, setTotalExtrasPrices] = useState(0);
  const [totalMainExtrasPrices, setTotalMainExtrasPrices] = useState(0);
  const [heights, setHeights] = useState({});
  const [allUserData, setAllUserData] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedAddressArray, setSelectedAddressArray] = useState([]);
  const [selectedBranchName, setSelectedBranchName] = useState("");
  const [selectedBranchInSelected, setSelectedBranchInSelected] =
    useState(null);
  const [branchId, setBranchId] = useState(null);
  const [selectedBranchNew, setSelectedBranchNew] = useState(null);
  const [deliveryMethod, setDeliveryMethod] = useState("delivery");
  const [branchOptions, setBranchOptions] = useState([]);
  const [savedBranch, setSavedBranch] = useState(null);
  const [orderNote, setOrderNote] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [deliveryTypeFromOrder, setDeliveryTypeFromOrder] = useState(null);
  const [deliveryMethodHasBeenSet, setDeliveryMethodHasBeenSet] =
    useState(false);
  const [addressWasManuallySelected, setAddressWasManuallySelected] =
    useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [orderId, setOrderId] = useState(null);
  const [orderCheck, setOrderCheck] = useState(null);
  const [orderData, setOrderData] = useState(null);
  const [didAutoOpenAddressCardAfterSearch, setDidAutoOpenAddressCardAfterSearch] = useState(false);
  const [showManualLoading, setShowManualLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [isAutoSearching, setIsAutoSearching] = useState(false);
  // const [preferredOrderSourceLabel, setPreferredOrderSourceLabel] = useState(null);
  const [preferredOrderSource, setPreferredOrderSource] = useState(null);
  const contentRefs = useRef({});
  const searchInputRef = useRef(null);
  const isTestEnv = process.env.NEXT_PUBLIC_ENV === "test";
  const validRoutes = ["create-order", "edit-order", "menus", "sections", "items", "gift-cards", "complaints", "orders"];
  if (!validRoutes.includes(orderType)) {
    notFound();
  }

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);


  useEffect(() => {
    const extrasTotal =
      Object.values(selectedItem?.selectedExtras || {})
        .flat()
        .reduce((sum, ex) => sum + (ex.price || 0) * (ex.quantity || 1), 0);

    const mainExtrasTotal =
      (selectedItem?.selectedMainExtras || []).reduce(
        (sum, ex) => sum + (ex.price || 0) * (ex.quantity || 1),
        0
      );

    const optionTotal = selectedItem?.selectedOption?.[0]?.price || 0;

    setTotalOptionPrices(optionTotal);
    setTotalExtrasPrices(extrasTotal);
    setTotalMainExtrasPrices(mainExtrasTotal);
  }, [selectedItem]);


  useEffect(() => {
    if (errorMenu?.message === "Invalid token") {
      handleInvalidToken();
    }
  }, [errorMenu, handleInvalidToken]);

  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true);
    } else if (isOnline && wasOffline) {
      toast.success("Online now!");
      refetchMenu();
      setWasOffline(false);
    }
  }, [isOnline, wasOffline]);
  const [extrasError, setExtrasError] = useState("");
  const selectedExtras = selectedItem?.selectedExtras;
  // const groupMax = selectedItem?.groupExtrasRules?.max;
  const groupMin = selectedItem?.groupExtrasRules?.min;

  const { handleVoidItems, cartItems, setCartItems, loadingVoid } = useVoidOrder({
    selectedUser,
    selectedAddress,
    deliveryMethod,
    savedBranch,
    selectedRestaurantId,
    token,
    apiBaseUrl,
    isEditMode,
    orderId,
    orderCheck,
  });

  console.log("cartItems", cartItems);


  const [newOpenGroups, setNewOpenGroups] = useState({});


  useEffect(() => {
    if (!selectedItem?.itemGroups?.length) return;

    const initOpenGroups = {};
    selectedItem.itemGroups.forEach((group) => {
      initOpenGroups[group.id] = true;

      const ref = contentRefs.current[group.id];
      if (ref) {
        const scrollHeight = ref.scrollHeight;
        setHeights((prev) => ({ ...prev, [group.id]: `${scrollHeight}px` }));
        setTimeout(() => {
          setHeights((prev) => ({ ...prev, [group.id]: "auto" }));
        }, 300);
      }
    });

    setNewOpenGroups(initOpenGroups);
  }, [selectedItem?.itemGroups]);


  const newToggleGroup = useCallback((groupId, forceValue) => {
    const gid = String(groupId);

    setNewOpenGroups((prev) => {
      const isNowOpen = forceValue !== undefined ? forceValue : !prev[gid];
      const ref = contentRefs.current[gid];

      if (ref) {
        if (isNowOpen) {
          const scrollHeight = ref.scrollHeight;
          setHeights((h) => ({ ...h, [gid]: `${scrollHeight}px` }));
          setTimeout(() => setHeights((h) => ({ ...h, [gid]: "auto" })), 300);
        } else {
          const currentHeight = ref.scrollHeight;
          setHeights((h) => ({ ...h, [gid]: `${currentHeight}px` }));
          requestAnimationFrame(() => setHeights((h) => ({ ...h, [gid]: "0px" })));
        }
      }

      return { ...prev, [gid]: isNowOpen };
    });
  }, []);

  const handleItemClick = async (item) => {
    if (!selectedUser?.id) {
      setShowUserWarningDialog(true);
      return;
    }
    setIsItemDialogOpen(true);
    setIsItemLoading(true);
    if (
      (deliveryMethod === "pickup" && !isBranchManuallySelected) ||
      savedBranch?.value === null
    ) {
      setShowBranchWarningDialog(true);
      // setMassegeNotSelectedBranch("Select branch first");
      return;
    }


    setSelectedItem(item);
    setIsItemDialogOpen(true);
    // setIsOpen(!isOpen);
    setNote("");
    setCounter(1);
    setTotalExtrasPrice(0);
    const initOpenGroups = {};
    (item.mainOptions || []).forEach(group => {
      initOpenGroups[group.id] = true; // كل تاب يفتح تلقائي
    });
    setOpenGroups(initOpenGroups);


    if (
      (deliveryMethod === "pickup" && !isBranchManuallySelected) ||
      savedBranch?.value === null
    ) {
      setMassegeNotSelectedBranch("Select branch first");
      return;
    }

    try {
      const response = await fetchViewItem(
        savedBranch?.value || selectedBranchInSelected?.value || selectedUser?.address[0].branch[0].id,
        item.id,
        token,
        apiBaseUrl
      );

      if (response?.response === false) {
        setMassegeInvaildToken(response.message);
        setSessionExpiredDialog(true);
        return;
      }
      setMassegeInvaildToken(null);
      if (response) {

        const firstInfo = response?.sizes?.[0] || null;

        const sizeCondiments = firstInfo?.size_condiments || [];
        const itemCondiments = response?.item_condiments || [];


        const itemOptions = (itemCondiments || []).filter(
          (g) => g?.type === "option" && (g?.condiments || []).length > 0
        );
        const sizeOptions = (sizeCondiments || []).filter(
          (g) => g?.type === "option" && (g?.condiments || []).length > 0
        );

        const itemExtras = (itemCondiments || []).filter(
          (g) => g?.type === "extra" && (g?.condiments || []).length > 0
        );
        const sizeExtras = (sizeCondiments || []).filter(
          (g) => g?.type === "extra" && (g?.condiments || []).length > 0
        );

        // size_condiments
        const itemGroups = [
          ...itemOptions,
          ...sizeOptions,
          ...sizeExtras,
          ...itemExtras,
        ];
        const normalizedGroups = itemGroups.map((g) => {
          const condiments = (g.condiments || []).map((c) => ({
            id: c.id,
            name: c.name_en || c.name || c.name_ar || "",
            price: Number(c.price || 0),
            min: Number(c.min ?? 0),
            max: Number(c.max ?? 1),
          }));

          let selectedCondiments = [];


          if (g.type === "option" && condiments.length > 0) {
            selectedCondiments = [{ ...condiments[0], quantity: 1 }];
          }

          return {
            id: g.id,
            group_name: g.group_name || g.name || "",
            type: g.type,
            min: Number(g.min ?? 0),
            max: Number(g.max ?? 0),
            condiments,
            selectedCondiments,
          };
        });
        const initialSelectedCondiments = normalizedGroups.reduce((acc, g) => {
          if (g.selectedCondiments.length > 0) {
            acc[g.id] = g.selectedCondiments;
          }
          return acc;
        }, {});

        setSelectedItem({
          id: response?.id,
          name: response?.name_en,
          description_en: response?.description_en,
          description_ar: response?.description_ar,
          image: response?.image,
          price: firstInfo?.price?.price,
          availability: firstInfo?.availability?.availability,
          info: response?.sizes || [],
          selectedInfo: firstInfo?.size_en || "",
          selectedIdSize: firstInfo?.id || "",
          itemGroups: normalizedGroups,
          selectedCondiments: initialSelectedCondiments,
          _itemCondiments: response?.item_condiments || [],
          selectedCondimentsIds: normalizedGroups.flatMap(g => g.selectedCondiments.map(c => c.id)),
        });
      }
    } catch (error) {
      console.error("Error fetching item details:", error);
    } finally {
      setIsItemLoading(false);
    }

  };

  const handleEditItem = async (item) => {
    setIsItemDialogOpen(true);
    setIsItemLoading(true);
    setNote(item.note || "");

    setCounter(item.quantity);
    setTotalExtrasPrice(0);

    const cartItem = cartItems.find((c) => c.cartId === item.cartId);
    if (!cartItem) return;

    try {
      const response = await fetchViewItem(
        savedBranch?.value || selectedBranchInSelected?.value || selectedUser?.address[0].branch[0].id,
        item.id,
        token,
        apiBaseUrl
      );
      console.log("response", response)
      if (response?.response === false) {
        setMassegeInvaildToken(response.message);
        return;
      }

      setMassegeInvaildToken(null);

      if (response) {
        const selectedSizeInfo =
          response?.sizes?.find((s) => s.id === cartItem.selectedIdSize) ||
          response?.sizes?.[0];

        const sizeCondiments = selectedSizeInfo?.size_condiments || [];
        const itemCondiments = response?.item_condiments || [];

        const itemOptions = itemCondiments.filter(
          (g) => g.type === "option" && (g.condiments || []).length > 0
        );
        const sizeOptions = sizeCondiments.filter(
          (g) => g.type === "option" && (g.condiments || []).length > 0
        );
        const itemExtras = itemCondiments.filter(
          (g) => g.type === "extra" && (g.condiments || []).length > 0
        );
        const sizeExtras = sizeCondiments.filter(
          (g) => g.type === "extra" && (g.condiments || []).length > 0
        );
        const itemGroups = [
          ...itemOptions,
          ...sizeOptions,
          ...sizeExtras,
          ...itemExtras,
        ];

        const buildSelectedCondimentsFromSize = (normalizedGroups, sizeCondimentsArr) => {
          const selected = {}; // { [groupId]: [{id,name,price,quantity}] }

          const arr = Array.isArray(sizeCondimentsArr) ? sizeCondimentsArr : [];

          for (const sc of arr) {
            const condimentId = Number(sc?.condiment_id);
            const qty = Number(sc?.count) || 1;

            // دور على الجروب اللي فيه الـ condiment ده
            const group = normalizedGroups.find(g =>
              (g.condiments || []).some(c => Number(c.id) === condimentId)
            );
            if (!group) continue;

            const gid = String(group.id);

            const condiment = (group.condiments || []).find(c => Number(c.id) === condimentId);
            if (!condiment) continue;

            if (!selected[gid]) selected[gid] = [];

            // لو نفس الـ condiment اتكرر (count ممكن يكون 2 أو element مكرر) نجمعهم
            const existing = selected[gid].find(x => Number(x.id) === condimentId);
            if (existing) {
              existing.quantity += qty;
            } else {
              selected[gid].push({
                ...condiment,
                quantity: qty,
              });
            }
          }

          return selected;
        };
        const normalizedGroups = itemGroups.map((g) => ({
          id: g.id,
          group_name: g.group_name || g.name || "",
          type: g.type,
          min: Number(g.min ?? 0),
          max: Number(g.max ?? 0),
          condiments: (g.condiments || []).map((c) => ({
            id: c.id,
            name: c.name_en || c.name || c.name_ar || "",
            price: Number(c.price || 0),
            min: Number(c.min ?? 0),
            max: Number(c.max ?? 1),
          })),
        }));
        const initialSelectedCondiments =
          cartItem?.selectedCondiments && Object.keys(cartItem.selectedCondiments).length > 0
            ? cartItem.selectedCondiments
            : buildSelectedCondimentsFromSize(normalizedGroups, cartItem?.size_condiments);



        const total = Number(cartItem.total || selectedSizeInfo?.price?.price || 0);
        setSelectedItem({
          id: response?.id,
          name: response?.name_en,
          description_en: response?.description_en,
          description_ar: response?.description_ar,
          image: response?.image,
          price: selectedSizeInfo?.price?.price,
          availability: selectedSizeInfo?.availability?.availability,
          info: response?.sizes || [],
          selectedInfo:
            cartItem?.selectedInfo || selectedSizeInfo?.size_en || "",
          selectedIdSize: selectedSizeInfo?.id || "",
          cartId: cartItem.cartId,
          free: cartItem?.free ?? false,
          selectedoption: cartItem.selectedoption || [],
          selectedoptionId: cartItem.selectedoption?.map((o) => o.id) || [],
          itemGroups: normalizedGroups,
          // selectedCondiments: cartItem.selectedCondiments || {},
          selectedCondimentsIds: Array.from(
            new Set(
              Object.values(initialSelectedCondiments || {})
                .flat()
                .map((x) => x.id)
            )
          ),
          selectedCondiments: initialSelectedCondiments || {},
          quantity: cartItem.quantity || 1,
          note: cartItem?.note || "",
          _itemCondiments: response?.item_condiments || [],
          total,
          sub_total: total,

        });

      }
    } catch (error) {
      console.error("Error fetching item details:", error);
    } finally {
      setIsItemLoading(false);
    }
  };

  const handleNewUserClick = () => {
    setSelectedItem(null);
    setIsNewUserDialogOpen(true);
  };
  const filteredCartItems = cartItems.filter(item => !(item.isOld && item.quantity === 0));

  const handleClearSearch = () => setSearchQuery("");

  const displayedItems = useMemo(() => {
    return items.filter((item) => {
      const itemName = language === "en" ? item.name_en : item.name_ar;

      if (!itemName) return false; // تأكد من وجود الاسم

      const matchesSearch = itemName
        .toLowerCase()
        .includes(searchQuery?.toLowerCase());

      const matchesSection =
        activeSection === "all" || item.section === activeSection;

      return matchesSearch && matchesSection;
    });
  }, [items, searchQuery, activeSection, language]);

  const getAllCondimentsForPricing = (item) => {
    const sc = item?.selectedCondiments;

    if (
      sc &&
      typeof sc === "object" &&
      !Array.isArray(sc) &&
      Object.keys(sc).length > 0
    ) {
      return Object.values(sc)
        .flat()
        .map((c) => ({
          id: c?.id,
          price: Number(c?.price) || 0,
          quantity: Number(c?.quantity) || 1,
        }));
    }

    if (Array.isArray(item?.size_condiments) && item.size_condiments.length > 0) {
      return item.size_condiments.map((c) => ({
        id: Number(c?.condiment_id),
        price: Number(c?.price) || Number(c?.condiment_info?.price) || 0,
        quantity: Number(c?.count) || 1,
      }));
    }

    return [];
  };
  const getCartItemTotal = (item) => {
    if (item?.free) return 0;

    const basePrice = Number(item?.price) || 0;
    const quantity = Number(item?.quantity) || 0;

    const allCondiments = getAllCondimentsForPricing(item);
    const condimentsTotal = allCondiments.reduce((sum, c) => {
      return sum + Number(c.price) * Number(c.quantity);
    }, 0);

    return (basePrice + condimentsTotal) * quantity;
  };
  const lowestCartTotal = useMemo(() => {
    const list = (filteredCartItems || []);

    if (list.length <= 1) {
      return { lowest: null, allEqual: true };
    }

    const totals = list.map((it) => Number(getCartItemTotal(it)) || 0);

    const lowest = Math.min(...totals);

    const eps = 0.0001;
    const allEqual = totals.every((t) => Math.abs(t - totals[0]) < eps);

    return { lowest, allEqual };
  }, [filteredCartItems]);


  const filteredSections = useMemo(() => {
    if (!searchQuery) {
      return sections;
    }

    return sections.filter(
      (section) =>
        section.id === "all" ||
        displayedItems.some((item) => item.section === section.id)
    );
  }, [searchQuery, displayedItems]);

  useEffect(() => {
    if (orderType === "edit-order") {
      setIsEditMode(true);
    } else if (orderType === "create-order") {
      localStorage.removeItem("order");
      setIsEditMode(false);
      setSearch("")
    }
    const previousPath = sessionStorage.getItem("previousPath");

    sessionStorage.setItem("previousPath", window.location.pathname);
  }, [orderType]);

  useEffect(() => {
    const orderData = localStorage.getItem("order");
    setOrderData(orderData)
    //  console.log("Order Data userdata:", orderData);
    if (orderData) {
      setIsEditMode(true);
      const parsedOrder = JSON.parse(orderData);
      const phoneFromOrder = parsedOrder?.details?.user_data?.phone;
      setOrderData(parsedOrder);
      setIsEditMode(true);
      if (phoneFromOrder) {
        setSearch(phoneFromOrder);
        setPhone(phoneFromOrder);

        setTimeout(() => {
          handleSearch(phoneFromOrder);
        }, 0);
      }
    } else {
      setAllUserData(null);
      setSelectedAddress(null);
      setPhone("");
      // setAllUserData(null);
    }
  }, []);

  useEffect(() => {
    if (isLoadingUserDataForSerach) return;
    if (isEditMode && orderData) {
      // Set the parsed data into state
      setIsEditMode(true);
      const orderNote = orderData?.details?.notes || "";
      const orderId = orderData?.details?.order_id;
      const ordercheck = orderData?.details?.check_id || "";
      const restaurantidCheck = orderData?.details?.restaurant_id || "";
      const deliveryType = Number(orderData?.details?.delivery_type);
      const branchId = Number(orderData?.details?.branch_id) || "";
      const AdderssOrder = orderData?.details?.address_info;
      setDeliveryTypeFromOrder(deliveryType);
      setAddressId(addressId);


      if (restaurantidCheck) {
        setIsEditMode(true);
        setInitialRestaurantIdFromOrder(Number(restaurantidCheck));
      }
      if (branchId && branchOptions.length > 0) {
        const matchedBranch = branchOptions.find(
          (branch) => branch.value === Number(branchId)
        );

        if (
          AdderssOrder &&
          Array.isArray(selectedAddressArray) &&
          !addressWasManuallySelected
        ) {
          const matchedAddress = selectedUser?.address?.find(
            (add) => add.id === AdderssOrder.id
          );

          if (matchedAddress) {
            setSelectedAddress(matchedAddress);
          }
        }

        if (matchedBranch) {
          setSelectedBranchInSelected(matchedBranch);
          setSelectedBranchId(matchedBranch.value);
          setSelectedBranchName(matchedBranch.label);
          setSavedBranch(matchedBranch);
          setSelectedBranchPriceList(matchedBranch.priceList);
          setIsBranchManuallySelected(true);
          setMassegeNotSelectedBranch("");
        }
      }

      // console.log("restaurantidCheck", restaurantidCheck);
      const visaFromNote = orderNote.toLowerCase().includes("visa");
      setOrderId(orderId);
      setOrderCheck(ordercheck);
      if (!isNoteModified) {
        setNotesOrderNotes(orderNote);
        setValueCreateOrder("notes", orderNote);
      }
      if (visaFromNote) {
        const visaOption = orderPaymenyOptions.find(
          (options) => options.value === 2
        );
        if (visaOption) {
          setSelectedOrderPaymeny(visaOption);
          setValueCreateOrder("orderpayment", visaOption.value);
        }
      }
      // setNotesOrderNotes(orderNote);
      const items = orderData?.items;
      // console.log("orderData", orderData);


      if (Array.isArray(items)) {
        const transformedItems = items.map((item, index) => {
          const id = item?.info?.item_code;
          const quantity = item?.count || 0;
          const basePrice = parseFloat(item?.info?.price?.price || 0);

          const condimentsTotal = (item?.size_condiments || []).reduce(
            (sum, cond) =>
              sum + (parseFloat(cond.price) || 0) * (cond.count || 1),
            0
          );

          const total = (basePrice + condimentsTotal) * quantity;

          return {
            id: id ? `${id}` : undefined,
            quantity,
            price: basePrice,
            selectedInfo:
              item?.info?.price?.size_en || item?.info?.size_en || "",
            selectedExtras: item?.extras || [],
            selectedIdSize: item?.info?.id,
            selectedMainExtras: [],
            size_condiments: item?.size_condiments,
            note: item?.special || "",
            free: Boolean(item?.free),
            // free: index === items.length - 1,
            total, // السعر النهائي المحسوب
            sub_total: total,
            cartId: uuidv4(), isOld: true,
          };
        });

        // console.log("loaded cart items:", transformedItems);
        setCartItems(transformedItems);
      } else {
        console.log("No valid items array found in parsedOrder.");
      }
    }
  }, [selectedUser, branchOptions, isEditMode, orderData, isLoadingUserDataForSerach]);

  useEffect(() => {
    if (isEditMode && deliveryTypeFromOrder && !deliveryMethodHasBeenSet) {
      const deliveryTypeFromOrder =
        Number(orderData?.details?.delivery_type) || "";
      const type = deliveryTypeFromOrder === 2 ? "pickup" : "delivery";
      setDeliveryMethod(type);
      setDeliveryMethodHasBeenSet(true);
    }
  }, [isEditMode, deliveryTypeFromOrder, deliveryMethodHasBeenSet]);

  useEffect(() => {
    if (branches?.length) {
      setBranchOptions(
        branches.map((branch) => ({
          value: branch.id,
          label: branch.name_en,
          priceList: branch.price_list,
          deliveryFees: branch.delivery_fees,
        }))
      );
    }

    if (branches?.length > 0 && !isEditMode) {
      const firstBranch = branches[0];
      // تخزين أول فرع تلقائيًا
      setSelectedBranchId(firstBranch.id);
      // setSelectedBranchName(firstBranch.name_en);
      setSavedBranch({
        value: firstBranch.id,
        label: firstBranch.name_en,
        priceList: firstBranch.price_list,
        deliveryFees: firstBranch.delivery_fees,
      });

      setSelectedBranchPriceList(firstBranch.price_list);
    }
  }, [branches, isEditMode]);
  const [addressId, setAddressId] = useState(null);

  useEffect(() => {

    const handleBeforeUnload = (event) => {
      if (search) {
        const message =
          "Are you sure you want to leave? Your search data will be lost.";
        event.returnValue = message;
        return message;
      }
    };

    // إضافة مستمع لحدث beforeunload
    window.addEventListener("beforeunload", handleBeforeUnload);

    // تنظيف المستمع عند الخروج من الصفحة أو عند تغيير الكومبوننت
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [search]);

  useEffect(() => {
    setAllUserData(null); // لو دي الحالة اللي بتتحكم في selectedUser
    setPhone("");
    setSelectedAddress(null);
    // setErrorSearchUser("");
    return () => {
      queryClient.removeQueries(["userSearch", search]);
    };
  }, []);

  // const handleSearch = () => {
  //   setPreferredOrderSource(null);
  //   setHasSearched(true);
  //   if (search) {
  //     setShowManualLoading(true);
  //     setPhone(search);
  //     refetch().finally(() => setShowManualLoading(false));
  //     if (selectedBranch) {
  //       setSelectedBranchPriceList(selectedBranch.price_list);
  //     }
  //   } else {
  //     setErrorSearchUser("Please enter a valid search.");
  //   }
  // };

  const handleSearch = (fromAuto = false) => {
    const isTalabat = String(search).trim() === "1012";
    const isAuto = fromAuto || isTalabat;
    setDidAutoOpenAddressCardAfterSearch(false);
    if (!isAuto) {
      setPreferredOrderSource(null);
      if (orderSourceOptions?.length > 0) {
        const first = orderSourceOptions[0];
        setOrderSourceSelected(first);
        setValueCreateOrder("ordersource", first.label, { shouldValidate: true });
      }
    } else {
      // ✅ لو هو 1012 يبقى "طلبات" حتى لو جاي من Enter/نظارة
      setPreferredOrderSource({ label: "Talabat", nonce: Date.now() });

      const matched = orderSourceOptions?.find(
        (opt) => normalize(opt.label) === normalize("Talabat")
      );
      if (matched) {
        setOrderSourceSelected(matched);
        setValueCreateOrder("ordersource", matched.label, { shouldValidate: true });
      }
    }

    setHasSearched(true);
    if (search) {
      setShowManualLoading(true);
      setPhone(search);
      refetch().finally(() => setShowManualLoading(false));
      if (selectedBranch) {
        setSelectedBranchPriceList(selectedBranch.price_list);
      }
    } else {
      setErrorSearchUser("Please enter a valid search.");
    }
  };

  // Auto search from URL param
  useEffect(() => {
    if (isEditMode) return;

    const p = searchParams.get("customer_phone");
    if (!p) return;

    const normalized = String(p).replace(/\D/g, "");
    if (!normalized) return;

    autoPhoneRef.current = normalized;
    setSearch(normalized);
  }, [searchParams, isEditMode]);

  useEffect(() => {
    const target = autoPhoneRef.current;
    if (!target) return;

    if (search !== target) return;

    if (didAutoSearchRef.current) return;
    didAutoSearchRef.current = true;

    handleSearch();


  }, [search, pathname, router]);



  useEffect(() => {
    if (isAutoSearching && search === "1012") {
      handleSearch(true);
      setIsAutoSearching(false);
    }
  }, [search, isAutoSearching]);

  const handleAutoSearch = () => {
    setSearch("1012");
    setIsAutoSearching(true);

    const pref = { label: "Talabat", nonce: Date.now() };
    setPreferredOrderSource(pref);

    // ✅ لو Talabat موجودة اختارها فورًا
    const matched = orderSourceOptions?.find(
      (opt) => normalize(opt.label) === normalize("Talabat")
    );
    if (matched) {
      setOrderSourceSelected(matched);
      setValueCreateOrder("ordersource", matched.label, { shouldValidate: true });
    }
  };

  useEffect(() => {

    if (!selectedUser?.id) {
      setSelectedAddressArray([]);
      setSelectedAddress(null);
      setSelectedBranch(null);
      setBranchId(null);
      return;
    }
    // setAddressWasManuallySelected(false);
    const addresses = selectedUser.address || [];
    setSelectedAddressArray(addresses);
    if (isEditMode) return;

    if (addresses.length > 0) {
      const isNewAddressAdded = localStorage.getItem("newAddressAdded") === "true";
      const editedAddressId = localStorage.getItem("editedAddressId");
      if (isNewAddressAdded) {
        const lastAddress = addresses[addresses.length - 1]
        setSelectedAddress(lastAddress);
        setAddressWasManuallySelected(true);
        localStorage.removeItem("newAddressAdded")
        setDeliveryMethod("delivery");
        return;
      }
      if (editedAddressId) {
        const editedAddress = addresses.find(addr => addr.id === Number(editedAddressId));
        if (editedAddress) {
          setSelectedAddress(editedAddress);
          setDeliveryMethod("delivery");
          localStorage.removeItem("editedAddressId")
        }
        return;
      }
      const keepSelectedAddressId = localStorage.getItem("keepSelectedAddressId");
      if (keepSelectedAddressId) {
        const foundAddress = addresses.find(
          (a) => a.id === Number(keepSelectedAddressId)
        );
        if (foundAddress) {
          setSelectedAddress(foundAddress);
          setDeliveryMethod("delivery");
          localStorage.removeItem("keepSelectedAddressId");
          return;
        }
      }
      if (!addressWasManuallySelected) {
        const firstAddress = addresses[0];
        setDeliveryMethod("delivery");
        setSelectedAddress(firstAddress);
        setSelectedBranch(firstAddress.branch?.[0]);
      }
    } else {
      setDeliveryMethod("pickup");
      setSelectedAddress(null);
      setSelectedBranch(null);
      setBranchId(null);

      if (branchOptions?.length === 1) {
        const onlyBranch = branchOptions[0];
        setSelectedBranchInSelected(onlyBranch);
        setBranchId(onlyBranch.value);
      }
    }
  }, [selectedUser, branchOptions]);
  useEffect(() => {
    setAddressWasManuallySelected(false);
  }, [selectedUser?.id]);

  // console.log("selectedUser", selectedUser)
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      const isTalabat = String(search).trim() === "1012";
      handleSearch(isTalabat);
    }
  };

  const handleClear = () => {
    setSearch("");
    setPhone("");
    setHasSearched(false);
    setShowManualLoading(false);
    setAllUserData(null);
    setSelectedAddress(null);
    setSelectedAddressArray([]);
    setCartItems([]);
    setIsEditMode(false);
    queryClient.setQueryData(["userSearch", search], null);
    setTimeout(() => {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }, 100);
  };

  const [selectedEditAddress, setSelectedEditAddress] = useState(null);
  const [addressToDelete, setAddressToDelete] = useState(null);

  const handleIncreaseTable = (cartId) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.cartId === cartId
          ? {
            ...item,
            quantity: item.quantity + 1,
            total: (item.quantity + 1) * item.price,
          }
          : item
      )
    );
  };

  const handleDecreaseTable = (cartId) => {
    setCartItems(
      (prevItems) =>
        prevItems
          .map((item) => {
            if (item.cartId === cartId) {

              if (isEditMode && item.isOld) {
                const newQuantity = Math.max(item.quantity - 1, 0)
                return {
                  ...item, quantity: newQuantity, total: newQuantity * item.price
                }
              } else {
                if (item.quantity > 1) {
                  return {
                    ...item,
                    quantity: item.quantity - 1,
                    total: (item.quantity - 1) * item.price,
                  };
                } else {
                  // لما الكمية تكون 1 ونضغط "-" يتم الحذف فورًا
                  handleRemoveItem(cartId);

                  return null; // إزالة العنصر
                }
              }
            }
            return item;
          })
          .filter(Boolean) // إزالة العناصر المحذوفة
    );
  };


  const handleRemoveItem = (cartId) => {
    setCartItems((prevItems) =>
      // prevItems.filter((item) => item.cartId !== cartId)

      prevItems.map((item) => {
        if (item.cartId === cartId) {
          if (item.isOld) {
            return { ...item, quantity: 0, total: 0, sub_total: 0, isOld: true, }
          } else {
            return null;
          }
        }
        return item;
      }).filter(Boolean)
    );

  };

  const [note, setNote] = useState("");



  const handleAddToCart = () => {
    if (groupMin === 1 && selectedExtras.length === 0) {
      setExtrasError("Please select at least one from this group.");
      // setIsOpen(true);
      return; // وقف الإضافة
    }

    setExtrasError("");
    const selectedOptionFromGroups = (selectedItem?.itemGroups || [])
      .filter((g) => g?.type === "option")
      .flatMap((g) =>
        (selectedItem?.selectedCondiments?.[g.id] || []).map((c) => ({
          ...c,
          quantity: c.quantity || 1,
        }))
      );
    const calculateTotal = () => {
      const basePrice =
        Number(
          selectedItem.info?.find((s) => s?.id === selectedItem.selectedIdSize)
            ?.price?.price
        ) || 0;


      return (
        (basePrice * counter)
      );
    };

    setCartItems((prevItems) => {
      const isEditing = !!selectedItem.cartId;

      if (isEditing) {
        // تعديل عنصر موجود
        const existingItemIndex = prevItems.findIndex(
          (item) => item.cartId === selectedItem.cartId
        );

        if (existingItemIndex !== -1) {
          const updatedItems = [...prevItems];
          updatedItems[existingItemIndex] = {
            ...selectedItem,
            quantity: counter,
            total: calculateTotal(),
            note: note,
            cartId: selectedItem.cartId,
            free: selectedItem?.free ?? false,
            selectedExtras: Object.values(selectedItem.selectedExtras || {}).flat(),
            selectedCondiments: selectedItem.selectedCondiments || {},
            selectedoption: selectedOptionFromGroups,
            selectedoptionId: selectedOptionFromGroups.map((o) => o.id),
            selectedIdSize: selectedItem.selectedIdSize,
            selectedInfo: selectedItem.selectedInfo,
          };
          return updatedItems;
        }
      }

      return [
        ...prevItems,
        {
          ...selectedItem,
          id: selectedItem.id,
          quantity: counter,
          total: calculateTotal(),
          sub_total: calculateTotal(),
          note: note,
          cartId: uuidv4(),
          free: false,
          selectedCondiments: selectedItem.selectedCondiments || {},
          selectedExtras: Object.values(selectedItem.selectedExtras || {}).flat(),
          selectedoption: selectedOptionFromGroups,
          selectedoptionId: selectedOptionFromGroups.map((o) => o.id),
          selectedIdSize: selectedItem.selectedIdSize,
          selectedInfo: selectedItem.selectedInfo, isOld: false,
        },
      ];
    });

    // reset
    // setNote("");
    setEditingItemIndex(null);
    setIsItemDialogOpen(false);
  };
  // console.log("cartItems", cartItems);

  // console.log("selectedItem", selectedItem);


  const handleReorder = async (order) => {
    try {
      const updatedItems = [];
      const branchId =
        savedBranch?.value ||
        selectedBranchInSelected?.value ||
        selectedUser?.address[0].branch[0].id;
      for (const orderItem of order.items) {
        const response = await fetchViewItem(
          branchId,
          orderItem.item.id,
          token,
          apiBaseUrl
        );
        const latestPrice = response?.info?.[0]?.price;

        updatedItems.push({
          // id: orderItem.item.id,
          name: orderItem.item.name_en || orderItem.item.size_en,
          image: orderItem.item.image,
          quantity: orderItem.count,
          price: Number(latestPrice ?? orderItem.sub_total),
          sub_total: Number(latestPrice ?? orderItem.sub_total) * orderItem.count,
          cartId: uuidv4(),
          free: Boolean(orderItem?.free),
          selectedExtras: orderItem.extras || [],
          selectedoption: orderItem.options || [],
          note: orderItem.special || "",
          isOld: false,
        });
      }
      setCartItems(updatedItems);
      localStorage.setItem("cartItems", JSON.stringify(updatedItems));
      setLastOrderDialogOpen(false);
      // toast.success("Order reordered successfully!");
    } catch (error) {
      console.error("Error reordering:", error);
      toast.error("Failed to reorder. Please try again.");
    }
  };

  useEffect(() => {
    if (!selectedItem || !isItemDialogOpen) return;

    setCartItems((prev) =>
      prev.map((it) =>
        it.cartId === selectedItem.cartId
          ? { ...it, quantity: counter, total: counter * it.price }
          : it
      )
    );
  }, [counter, isItemDialogOpen, selectedItem?.cartId]);
  const handleNoteChange = (e, cartId) => {
    const newNote = e.target.value;

    setCartItems((prevCart) =>
      prevCart.map((cartItem) =>
        cartItem.cartId === cartId ? { ...cartItem, note: newNote } : cartItem
      )
    );
  };

  const [initialRestaurantIdFromOrder, setInitialRestaurantIdFromOrder] =
    useState(null);

  useEffect(() => {
    if (dataRestaurants) {
      const formattedRestaurants = dataRestaurants.map((restaurant) => ({
        value: restaurant.id,
        label: restaurant.res_name_en,
      }));

      setRestaurantsSelect(formattedRestaurants);

      if (isEditMode && initialRestaurantIdFromOrder) {
        setSelectedRestaurantId(Number(initialRestaurantIdFromOrder));
      }

      else if (!isEditMode && !selectedRestaurantId && formattedRestaurants.length > 0) {
        setSelectedRestaurantId(formattedRestaurants[0].value);
      }
    }
  }, [dataRestaurants, isEditMode, initialRestaurantIdFromOrder]);

  useEffect(() => {
    if (selectedRestaurantId && SelectedBranchPriceist) {
      queryClient.prefetchQuery(
        ["menuList", selectedRestaurantId, SelectedBranchPriceist],
        () => fetchMenu(selectedRestaurantId, SelectedBranchPriceist)
      );
    }
  }, [selectedRestaurantId, SelectedBranchPriceist]);

  const [showRestaurantChangeAlert, setShowRestaurantChangeAlert] =
    useState(false);
  const [pendingRestaurant, setPendingRestaurant] = useState(null);

  const handleRestaurantChange = (selectedOption) => {
    if (cartItems.length > 0) {
      setPendingRestaurant(selectedOption);
      setShowRestaurantChangeAlert(true);
    } else {
      setSelectedRestaurantId(selectedOption.value);
      setSelectedBranchId(null);
      // refetchBranches();
      setCartItems([]);
      setActiveSection("all");
      setIsBranchManuallySelected(!!selectedBranchId);
      setSelectedBranchName("");
    }
  };

  const confirmRestaurantChange = () => {
    if (pendingRestaurant) {
      setSelectedRestaurantId(pendingRestaurant.value);
      setSelectedBranchId(null);
      // refetchBranches();
      setCartItems([]);
      setActiveSection("all");
      setShowRestaurantChangeAlert(false);
      setPendingRestaurant(null);
      setIsBranchManuallySelected(!!selectedBranchId);
      setSelectedBranchName("");
    }
  };

  // banches

  const [pendingBranch, setPendingBranch] = useState(null);
  const [showAlertBranch, setShowAlertBranch] = useState(false);

  const handleSelectChangeBranches = (selectedOption) => {
    // console.log("selectedOption",selectedOption);

    if (!selectedOption && !isEditMode) {
      setSelectedBranchInSelected(null);
      setSelectedBranchId(null);
      setSavedBranch(null);
      setSelectedBranchPriceList(null);
      setIsBranchManuallySelected(false);
      setMassegeNotSelectedBranch("Please select branch first");
      return;
    }

    const isFirstSelection = !selectedBranchInSelected;
    if (isFirstSelection && selectedOption?.priceList === 1) {
      updateBranch(selectedOption);
      setSelectedBranchName(selectedOption.label);
      return;
    }

    if (
      cartItems.length > 0 &&
      pendingBranch?.value !== selectedOption?.value &&
      selectedBranchInSelected?.value !== selectedOption.value
    ) {
      setPendingBranch(selectedOption);
      setShowAlertBranch(true);
      setCreateOrderDialogOpen(false);
    } else {
      updateBranch(selectedOption);
      setSelectedBranchName(selectedOption.label);
    }
  };

  const updateBranch = (selectedOption) => {
    setSelectedBranchInSelected(selectedOption);
    setSavedBranch(null);
    setSelectedBranchId(selectedOption.value);
    setSelectedBranchPriceList(selectedOption.priceList);
    setIsBranchManuallySelected(true);
    setMassegeNotSelectedBranch(null);
    setSavedBranch(selectedOption);
    refetchMenu();
  };


  useEffect(() => {
    if (
      deliveryMethod === "pickup" &&
      !isEditMode &&
      branchOptions.length > 0
    ) {

      const firstBranch = branchOptions[0];
      setSelectedBranchId(firstBranch.value);
      setSelectedBranchName(firstBranch.label);
      setSavedBranch(firstBranch);
      setSelectedBranchInSelected(firstBranch);
      setMassegeNotSelectedBranch(null);
    }
  }, [deliveryMethod, branchOptions]);
  useEffect(() => {
    if (!createOrderDialogOpen) return;
    if (!branchOptions?.length) return;

    const currentBranch = getValueCreateOrder("branches");

    const exists = branchOptions.some(
      (option) => Number(option.value) === Number(currentBranch)
    );

    if (!exists) {
      const firstBranch = branchOptions[0];

      setValueCreateOrder("branches", Number(firstBranch.value), {
        shouldValidate: true,
      });

      setSavedBranch(firstBranch);
      setSelectedBranchIdCreateOrder(Number(firstBranch.value));
      setSelectedBranchPriceList(firstBranch.priceList);
      setSelectedBranchInSelected(firstBranch);
      setSelectedBranchName(firstBranch.label);
    }
  }, [createOrderDialogOpen, branchOptions]);
  const handleConfirmChange = () => {
    // console.log("pendingBranch",pendingBranch);
    updateBranch(pendingBranch);
    setSelectedBranchName(pendingBranch.label);
    setShowAlertBranch(false);
    setCartItems([]);
  };

  const handleCancelChange = () => {
    setPendingBranch(null);
    setShowAlertBranch(false);
  };

  useEffect(() => {
    if (deliveryMethod !== "pickup") {
      setSelectedBranch(null);
      setSelectedBranchName("");
      setSelectedBranchInSelected(null);
      setSelectedBranchId(null);
    }
  }, [deliveryMethod]);
  const prevUserRef = useRef(null);
  const previousBranchId = useRef(null);
  useEffect(() => {
    if (
      selectedBranchNew?.id &&
      selectedBranchNew.id !== previousBranchId.current
    ) {
      refetchMenu();
      previousBranchId.current = selectedBranchNew.id; // تحديث القيمة القديمة
    }
  }, [selectedBranchNew?.id]);

  useEffect(() => {
    if (
      prevUserRef?.current !== null &&
      prevUserRef?.current?.id !== selectedUser?.id
    ) {
      // setDeliveryMethod("delivery");
      // setDeliveryMethod(
      //   selectedUser?.address?.length > 0 ? "delivery" : "pickup"
      // );
      prevUserRef.current = selectedUser;
      if (!isEditMode) {
        setSelectedBranch(null);
        setSelectedBranchName("");
        setSelectedBranchInSelected(null);
        setSelectedBranchId(null);
        setCartItems([]);
      }
    }

    prevUserRef.current = selectedUser;
  }, [selectedUser, isEditMode]);

  useEffect(() => {
    setIsBranchManuallySelected(!!selectedBranchId);
  }, [selectedBranchId]);


  const [showDateTime, setShowDateTime] = useState(false);


  // order source
  // const orderSourceOptions = orderSource?.map((val) => ({
  //   value: val.id,
  //   label: val.source_name,
  // }));
  const orderSourceOptions = useMemo(() => {
    return (orderSource || []).map((val) => ({
      value: val.id,
      label: val.source_name,
    }));
  }, [orderSource]);
  const [orderSourceSelected, setOrderSourceSelected] = useState(null);

  const currentOrderSource = useWatch({
    control: controlCreateOrder,
    name: "ordersource",
  });
  useEffect(() => {
    if (orderSourceOptions?.length > 0 && !orderSourceSelected) {
      const firstOption = orderSourceOptions[0];

      if (orderSourceSelected?.label !== firstOption.label) {
        setOrderSourceSelected(firstOption);
        setValueCreateOrder("ordersource", firstOption.label);
      }
    }
  }, [orderSourceOptions]);
  const normalize = (s) => (s ?? "").toString().trim().toLowerCase();

  useEffect(() => {
    if (!preferredOrderSource?.label) return;
    if (!orderSourceOptions?.length) return;

    const target = normalize(preferredOrderSource.label);

    const matched = orderSourceOptions.find(
      (opt) => normalize(opt.label) === target
    );

    if (!matched) return;

    // موجود -> اختاره تلقائي
    setOrderSourceSelected(matched);
    setValueCreateOrder("ordersource", matched.label, { shouldValidate: true });
  }, [preferredOrderSource?.nonce, setValueCreateOrder]);
  // console.log("orderSourceSelected", orderSourceSelected);
  // order type

  const orderTypeOptions = [
    { value: 1, label: "Delivery" },
    { value: 2, label: "Pickup" },
  ];

  const [selectedOrderType, setSelectedOrderType] = useState(null);

  useEffect(() => {
    if (orderTypeOptions.length > 0) {
      const defaultValue =
        deliveryMethod === "pickup" ? orderTypeOptions[1] : orderTypeOptions[0];

      setSelectedOrderType(defaultValue);
      setValueCreateOrder("ordertype", defaultValue.value);

      // console.log("🚀 selectedOrderType Updated:", defaultValue);
    }
  }, [deliveryMethod]);

  // useEffect(() => {
  //   const currentSelectedBranchId = getValueCreateOrder("branches");
  //   const deliveryBranch = selectedAddress?.branch?.[0]?.id || null;
  //   // console.log("selectedAddress",selectedAddress);

  //   if (deliveryMethod === "pickup") {
  //     if (selectedBranchId && selectedBranchId !== currentSelectedBranchId) {
  //       setValueCreateOrder("branches", selectedBranchId, {
  //         shouldValidate: true,
  //       });
  //     }
  //   }

  //   if (deliveryMethod === "delivery") {
  //     if (deliveryBranch && deliveryBranch !== currentSelectedBranchId) {
  //       setValueCreateOrder("branches", deliveryBranch, {
  //         shouldValidate: true,
  //       });
  //       setSelectedBranchId(deliveryBranch);
  //       setSelectedBranch(null);
  //       setSelectedBranchName("");
  //       setSelectedBranchInSelected(null);
  //       setSelectedBranchId(null);
  //     }
  //   }
  // }, [selectedBranchId, deliveryMethod, selectedAddress, setValueCreateOrder]);

  //     const selectedAddressForTest = useMemo(() => {
  //   if (!selectedAddress) return selectedAddress;

  //   return {
  //     ...selectedAddress,
  //     branch: [],
  //   };
  // }, [selectedAddress]);
  const deliveryAddressBranchOptions = useMemo(() => {
    if (!selectedAddress?.branch?.length) return [];

    return selectedAddress.branch.map((branch) => ({
      value: branch.id,
      label: branch.name_en || branch.name_ar || branch.name || `Branch #${branch.id}`,
      priceList: branch.price_list,
      deliveryFees: branch.delivery_fees,
    }));
  }, [selectedAddress]);

  const createOrderDialogBranchOptions =
    selectedOrderType?.value === 1
      ? deliveryAddressBranchOptions
      : branchOptions;

  const hasNoBranchesForSelectedDeliveryAddress =
    deliveryMethod === "delivery" &&
    !!selectedAddress &&
    deliveryAddressBranchOptions.length === 0;
  const isCheckoutDisabledBecauseNoBranches = hasNoBranchesForSelectedDeliveryAddress;
  useEffect(() => {
    if (
      !didAutoOpenAddressCardAfterSearch &&
      hasSearched &&
      deliveryMethod === "delivery" &&
      selectedAddress &&
      (!selectedAddress?.branch || selectedAddress.branch.length === 0)
    ) {
      setIsOpenAddress(true);
      setDidAutoOpenAddressCardAfterSearch(true);
    }
  }, [
    didAutoOpenAddressCardAfterSearch,
    hasSearched,
    deliveryMethod,
    selectedAddress,
  ]);
  useEffect(() => {
    const currentSelectedBranchId = getValueCreateOrder("branches");
    const firstDeliveryBranch = deliveryAddressBranchOptions?.[0] || null;

    if (deliveryMethod === "pickup") {
      if (selectedBranchId && selectedBranchId !== currentSelectedBranchId) {
        setValueCreateOrder("branches", selectedBranchId, {
          shouldValidate: true,
        });
      }
      return;
    }

    if (deliveryMethod === "delivery") {
      if (firstDeliveryBranch) {
        if (firstDeliveryBranch.value !== currentSelectedBranchId) {
          setValueCreateOrder("branches", firstDeliveryBranch.value, {
            shouldValidate: true,
          });
        }

        setSelectedBranchIdCreateOrder(firstDeliveryBranch.value);
        setSelectedBranchPriceList(firstDeliveryBranch.priceList);
        setSavedBranch(firstDeliveryBranch);
        setSelectedBranchInSelected(firstDeliveryBranch);
        setSelectedBranchName(firstDeliveryBranch.label);
      } else {
        setValueCreateOrder("branches", "", {
          shouldValidate: true,
        });

        setSelectedBranchIdCreateOrder(null);
        setSelectedBranchInSelected(null);
        setSelectedBranchName("");
        setSavedBranch(null);
      }
    }
  }, [
    selectedBranchId,
    deliveryMethod,
    deliveryAddressBranchOptions,
    getValueCreateOrder,
    setValueCreateOrder,
  ]);
  useEffect(() => {
    // if (deliveryMethod === "delivery" && selectedUser?.address?.length > 0) {
    //   setSelectedAddress(selectedUser.address[0]);
    // }
    if (
      deliveryMethod === "delivery" &&
      selectedUser?.address?.length > 0 &&
      !selectedAddress
    ) {
      setSelectedAddress(selectedUser.address[0]);
    }
  }, [deliveryMethod, selectedUser]);
  useEffect(() => {
    if (selectedOrderType?.value === 2) {
      // console.log("selectedOrderType?.value",selectedOrderType?.value);
      setDeliveryMethod("pickup");
    } else {
      setDeliveryMethod("delivery");
    }
  }, [selectedOrderType]);

  useEffect(() => {
    if (selectedOrderType?.value === 2) {
      const selectedBranch = getValueCreateOrder("branches"); // احصل على الفرع المختار داخل الكنترول

      if (selectedBranch) {
        const matchedBranch = branchOptions?.find(
          (option) => option.value === selectedBranch
        );

        if (
          matchedBranch &&
          matchedBranch.value !== selectedBranchInSelected?.value
        ) {
          // تحديث القيم وكأن المستخدم اختار الفرع يدوياً
          handleSelectChangeBranches(matchedBranch);
        }
      }
    }
  }, [createOrderDialogOpen]);

  // console.log("setSelectedBranchInSelected",selectedBranchInSelected);

  const [selectedOrderPaymeny, setSelectedOrderPaymeny] = useState(null);
  const [notesOrderNotes, setNotesOrderNotes] = useState("");
  const [isNoteModified, setIsNoteModified] = useState(false);
  const orderPaymenyOptions = [
    { value: 1, label: "Cash" },
    { value: 2, label: "Visa" },
  ];

  useEffect(() => {
    const defaultValue = orderPaymenyOptions[0];
    setSelectedOrderPaymeny(defaultValue);
    setValueCreateOrder("orderpayment", orderPaymenyOptions[0].value);
  }, [setValueCreateOrder]);

  useEffect(() => {
    if (!isNoteModified) {
      if (selectedOrderPaymeny?.value === 2) {
        setNotesOrderNotes("الدفع فيزا");
        setValueCreateOrder("notes", "الدفع فيزا");
      } else {
        setNotesOrderNotes("");
        setValueCreateOrder("notes", "");
      }
    }
  }, [selectedOrderPaymeny, setValueCreateOrder, isNoteModified]);

  const handleTextareaChange = (e) => {
    const value = e.target.value;
    setIsNoteModified(true); // المستخدم عدل على الحقل
    setNotesOrderNotes(value);
    setValueCreateOrder("notes", value);
  };
  // console.log("selectedOrderPaymeny", selectedOrderPaymeny);
  const [selectedOrderStatus, setSelectedOrderStatus] = useState(null);
  const orderStatusOptions = [
    { value: 1, label: "Pending" },
    { value: 2, label: "New" },
  ];

  useEffect(() => {
    if (orderStatusOptions.length > 0) {
      const defaultValue = orderStatusOptions[0];
      setSelectedOrderStatus(defaultValue);
      setValueCreateOrder("orderstatus", orderStatusOptions[0].value);
    }
  }, [setValueCreateOrder]);
  const couponInputRef = React.useRef(null);

  useEffect(() => {
    if (setCreateOrderDialogOpen && couponInputRef.current) {
      couponInputRef.current.focus();
    }
  }, [setCreateOrderDialogOpen]);
  // console.log("selectedOrderStatus", selectedOrderStatus);
  // areas
  const [areaIdSelect, setAreaIdSelect] = useState(null);
  const areasOptions = areas?.map((area) => ({
    value: area?.id,
    label: area?.area_name_en,
  }));
  // console.log("areaIdSelect", areaIdSelect);

  const handleChangeArea = (selectValue) => {
    setAreaIdSelect(selectValue.value);
    // console.log("selected area", selectedArea);
  };


  const [totalExtrasPrice, setTotalExtrasPrice] = useState(0);
  // console.log("selectedEditAddress", selectedEditAddress);
  const [lodaingCreateOrder, setLodaingCreateOrder] = useState(false);
  const [lodaingCreateUserData, setLodaingCreateUserData] = useState(false);
  const [lodaingEditUserData, setLodaingEditUserData] = useState(false);
  const [lodaingEditDeletedAddress, setLodaingDeletedAddress] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedAddressType, setSelectedAddressType] = useState("home");
  const [addAddressType, setaddAddressType] = useState("home");
  const [editAddressType, seEditAddressType] = useState("home");
  const [customAddressName, setCustomAddressName] = useState("");
  const [isOpenAddress, setIsOpenAddress] = useState(false);
  const [isOpenUserData, setIsOpenUserData] = useState(true);
  // console.log("apiBaseUrl create order", apiBaseUrl);
  const [visibleItems, setVisibleItems] = useState(20);

  const lastOrder = selectedUser?.latest_orders?.reduce((latest, order) => {
    return new Date(order.created_at) > new Date(latest.created_at) ? order : latest;
  }, selectedUser?.latest_orders[0]);

  const fetchMoreData = () => {
    setVisibleItems((prev) => prev + 12); // كل مرة يزود 12
  };

  const onSubmithandleCreateOrder = async (data) => {
    console.log("data", data)
    setLodaingCreateOrder(true);

    try {
      await createOrder({
        lookupId: selectedUser?.id,
        address: selectedAddress?.id,
        area: selectedAddress?.area,
        notes: data.notes || "",
        discount:
          discountValue === "" || discountValue === null
            ? undefined
            : Number(discountValue),
        source: data.ordersource,
        status: data.orderstatus === 1 ? "pending" : "New",
        insertcoupon: data.insertcoupon,
        insertpoints: data.insertpoints,
        time: data?.startTime,
        payment: 1,
        delivery_type: data.ordertype,
        items: cartItems,
        lat: 0,
        lng: 0,
        branch: Number(data.branches || savedBranch?.value) || null,
        restaurant: selectedRestaurantId,
        token,
        apiBaseUrl,
        isEditMode,
        orderId,
        orderCheck,
      });
      toast.success(`Order ${isEditMode ? "updated" : "created"} successfully`);
      setCreateOrderDialogOpen(false);
      if (isEditMode) {
        router.push(`/${language}/dashboard`);
      }
      if (!isEditMode) {
        resetCreateOrder({
          ordertype:
            orderTypeOptions.length > 0 ? orderTypeOptions[0].value : "",
          ordersource:
            orderSourceOptions.length > 0 ? orderSourceOptions[0].label : "",
          orderstatus:
            orderStatusOptions.length > 0 ? orderStatusOptions[0].value : "",
          orderpayment:
            orderPaymenyOptions.length > 0 ? orderPaymenyOptions[0].value : "",
          discountValue: "",
          discountPercentage: "",
        });

        setShowDateTime(false);

        if (orderSourceOptions.length > 0) {
          setOrderSourceSelected(orderSourceOptions[0]);
        }
        if (orderStatusOptions.length > 0) {
          setSelectedOrderStatus(orderStatusOptions[0]);
        }
        setDiscountValue("");
        setDiscountPercentage("");
        setSearch("");
        setPhone("");
        setAllUserData(null);
        setActiveSection("all");
        setSelectedAddress(null);
        setSelectedAddressArray([]);
        setCartItems([]);
        setIsOpenUserData(true);
        setPreferredOrderSource(null);
        refetch();
        setTimeout(() => {
          if (searchInputRef.current) {
            searchInputRef.current.focus();
          }
        }, 100);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (error) {
      console.error(" خطأ في إنشاء الطلب:", error);
      toast.error(error.message || "حدث خطأ غير متوقع!");
    } finally {
      setLodaingCreateOrder(false);
      localStorage.removeItem("order");
    }
  };
  // console.log("cartItems", cartItems);

  // const grandTotal = cartItems.reduce((sum, item) => {
  //   const basePrice = parseFloat(item.price) || 0;
  //   const quantity = parseFloat(item.quantity) || 0;

  //   let extrasTotal = 0;
  //   let optionTotal = 0;
  //   let mainExtrasTotal = 0;

  //   // 🟡 الحالة الأولى: size_condiments موجودة
  //   if (Array.isArray(item.size_condiments) && item.size_condiments.length > 0) {
  //     const sizeCondimentsTotal = item.size_condiments.reduce(
  //       (acc, cond) =>
  //         acc + (parseFloat(cond.price) || 0) * (cond.count || 1),
  //       0
  //     );
  //     const itemTotal = (basePrice + sizeCondimentsTotal) * quantity;
  //     return sum + itemTotal;
  //   }

  //   // 🟢 الحالة الثانية: نحسب من selectedExtras و options
  //   extrasTotal =
  //     item.selectedExtras?.reduce(
  //       (acc, extra) =>
  //         acc + (parseFloat(extra.price) || 0) * (extra.quantity || 1),
  //       0
  //     ) || 0;

  //   optionTotal =
  //     (Array.isArray(item.selectedoption)
  //       ? item.selectedoption.reduce(
  //         (acc, option) => acc + (parseFloat(option.price) || 0),
  //         0
  //       )
  //       : 0);

  //   mainExtrasTotal =
  //     item.selectedMainExtras?.reduce(
  //       (acc, extra) => acc + (parseFloat(extra.price) || 0),
  //       0
  //     ) || 0;

  //   const itemTotal =
  //     (basePrice + extrasTotal + optionTotal + mainExtrasTotal) * quantity;

  //   return sum + itemTotal;
  // }, 0);
  const grandTotal = cartItems.reduce((sum, item) => {
    if (item?.free) return sum;
    const basePrice = Number(item?.price) || 0;
    const quantity = Number(item?.quantity) || 1;

    if (Array.isArray(item?.size_condiments) && item.size_condiments.length > 0) {
      const sizeCondimentsTotal = item.size_condiments.reduce((acc, cond) => {
        const price = Number(cond?.price) || 0;
        const qty = Number(cond?.count) || 1;
        return acc + price * qty;
      }, 0);
      return sum + (basePrice + sizeCondimentsTotal) * quantity;
    }

    const condimentsObj = item?.selectedCondiments;

    const condimentsTotal =
      condimentsObj && typeof condimentsObj === "object"
        ? Object.values(condimentsObj)
          .flat()
          .reduce((acc, c) => {
            const price = Number(c?.price) || 0;
            const qty = Number(c?.quantity) || 1;
            return acc + price * qty;
          }, 0)
        : 0;

    const itemTotal = (basePrice + condimentsTotal) * quantity;

    return sum + itemTotal;
  }, 0);

  // const formattedGrandTotal = parseFloat(grandTotal).toFixed(2);

  const [discountValue, setDiscountValue] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [order, setOrder] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const discount = 0;


  const Delivery =
    selectedOrderType?.value === 2
      ? 0
      : parseFloat(
        savedBranch?.deliveryFees ??
        selectedUser?.address?.[0]?.branch?.[0]?.delivery_fees ??
        0
      ) || 0;
  const taxCalc = Number(Tax) / 100

  const vatAmount = Tax > 0 ? (grandTotal - discount + Delivery) * taxCalc : 0;
  const totalAmount = (Number(grandTotal) || 0) - (Number(discount) || 0) + (Number(vatAmount) || 0) + (Number(Delivery) || 0);

  const finalTotal = useMemo(() => {
    let total =
      selectedOrderType?.value === 2 ? totalAmount - Delivery : totalAmount;
    const discountNumeric = Number(discountValue) || 0;
    return total - discountNumeric;
  }, [totalAmount, selectedOrderType, Delivery, discountValue]);


  const handleDiscountValueChange = (e) => {
    let value = parseFloat(e.target.value);

    if (!isNaN(value)) {
      if (value > totalAmount) {
        value = totalAmount;
      }
      const percentageValue = Number(((value / totalAmount) * 100).toFixed(3));
      setDiscountValue(value);
      setDiscountPercentage(percentageValue);
      setValueCreateOrder("discountValue", value);
      setValueCreateOrder("discountPercentage", percentageValue);
    } else {
      setDiscountValue("");
      setDiscountPercentage("");
      setValueCreateOrder("discountValue", undefined);
      setValueCreateOrder("discountPercentage", undefined);
    }
  };

  const handleDiscountPercentageChange = (e) => {
    let value = parseFloat(e.target.value);

    if (!isNaN(value)) {
      if (value > 100) {
        value = 100;
      }
      const valueFromPercentage = Number(((value / 100) * totalAmount).toFixed(3));
      setDiscountPercentage(value);
      setDiscountValue(valueFromPercentage);
      setValueCreateOrder("discountPercentage", value);
      setValueCreateOrder("discountValue", valueFromPercentage);
    } else {
      setDiscountPercentage("");
      setDiscountValue("");
      setValueCreateOrder("discountPercentage", undefined);
      setValueCreateOrder("discountValue", undefined);
    }
  };

  // const handleCacelOrder = () => {
  //   setSearch("");
  //   setPhone("");
  //   setAllUserData(null);
  //   setSelectedAddress(null);
  //   setSelectedAddressArray(null);
  //   setCartItems([]);
  //   setIsOpenUserData(true);
  //   setSelectedBranchPriceList(1);
  //   queryClient.removeQueries(["userSearch"], { exact: false });
  // };
  const handleCacelOrder = () => {
    if (isEditMode) {
      router.push(`/${language}/dashboard`);
    } else {
      setSearch("");
      setPhone("");
      setAllUserData(null);
      setSelectedAddress(null);
      setSelectedAddressArray(null);
      setCartItems([]);
      setIsOpenUserData(true);
      setSelectedBranchPriceList(1);
      setTimeout(() => {
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        }
      }, 100);
      window.scrollTo({ top: 0, behavior: "smooth" });
      // refetch();
      // queryClient.removeQueries(["userSearch"], { exact: false });
    }
  };
  const handleEditAddress = (address) => {
    setSelectedEditAddress(address);
    setOpenEditAddressDialog(true);
  };
  const [openDeleteAddress, setOpenDeleteAddress] = useState(false);

  const handleDeleteAddress = async (id) => {
    setLodaingDeletedAddress(true);
    try {
      if (selectedAddress?.id && selectedAddress.id !== id) {
        localStorage.setItem("keepSelectedAddressId", selectedAddress.id);
      }
      const response = await deleteAddress(id, token, apiBaseUrl);
      toast.success("Address deleted successfully");
      await refetch();
    } catch (error) {
      console.error("Error updating user address:", error);
      toast.error("Failed to update address. Please try again.");
    } finally {
      setLodaingDeletedAddress(false);
      setOpenDeleteAddress(false)
    }
    const updatedAddresses = selectedAddressArray.filter(
      (addr) => addr.id !== id
    );
    setSelectedAddressArray(updatedAddresses);

    if (selectedAddress?.id === id) {
      setSelectedAddress(
        updatedAddresses.length > 0 ? updatedAddresses[0] : null
      );
    } else {
      const stillExists = updatedAddresses.some(
        (addr) => addr.id === selectedAddress?.id
      );
      if (stillExists) {
        setSelectedAddress(selectedAddress);
      } else {
        setSelectedAddress(
          updatedAddresses.length > 0 ? updatedAddresses[0] : null
        );
      }
    }


  };

  useEffect(() => {
    if (isEditMode && search) {
      refetch();
    }
  }, [isEditMode, search]);

  useEffect(() => {
    const handleRouteChange = (url) => {
      const navType = performance.getEntriesByType("navigation")[0]?.type;

      // لو مش reload نمسح البيانات
      if (navType !== "reload") {
        localStorage.removeItem("order");
        queryClient.removeQueries(["userSearch", search], { exact: false });
      }
    };

    router.events?.on("routeChangeStart", handleRouteChange);

    return () => {
      router.events?.off("routeChangeStart", handleRouteChange);
    };
  }, [queryClient]);


  // const handleSelectCondiment = (group, condiment) => {
  //   setSelectedItem(prev => {
  //     const groupSelected = prev.selectedCondiments[group.id] || [];

  //     // إذا كان option → اختر هذا فقط
  //     if (group.type === "option") {
  //       return {
  //         ...prev,
  //         selectedCondiments: {
  //           ...prev.selectedCondiments,
  //           [group.id]: [{ ...condiment, quantity: 1 }],
  //         },
  //         selectedCondimentsIds: [
  //           ...new Set([
  //             ...Object.values(prev.selectedCondiments).flat().map(c => c.id),
  //             condiment.id,
  //           ]),
  //         ],
  //       };
  //     }

  //     // extra → toggle الاختيار
  //     const existing = groupSelected.find(c => c.id === condiment.id);
  //     const totalInGroup = groupSelected.reduce((sum, c) => sum + (c.quantity || 0), 0);

  //     // تحقق من max
  //     if (!existing && group.max > 0 && totalInGroup >= group.max) return prev;

  //     let updated;
  //     if (existing) {
  //       // إزالة إذا موجود
  //       updated = groupSelected.filter(c => c.id !== condiment.id);
  //     } else {
  //       // إضافة جديد
  //       updated = [...groupSelected, { ...condiment, quantity: 1 }];
  //     }

  //     return {
  //       ...prev,
  //       selectedCondiments: {
  //         ...prev.selectedCondiments,
  //         [group.id]: updated,
  //       },
  //       selectedCondimentsIds: [
  //         ...new Set(Object.values({ ...prev.selectedCondiments, [group.id]: updated }).flat().map(c => c.id)),
  //       ],
  //     };
  //   });
  // };
  // const handleSelectCondiment = (group, condiment) => {
  //   const gid = String(group.id);

  //   setSelectedItem((prev) => {
  //     const prevSelected = prev.selectedCondiments || {};

  //     // OPTION: max=1 => نخزن عنصر واحد فقط (quantity=1)
  //     if (group.type === "option") {
  //       return {
  //         ...prev,
  //         selectedCondiments: {
  //           ...prevSelected,
  //           [gid]: [{ ...condiment, quantity: 1 }],
  //         },
  //       };
  //     }

  //     // EXTRA: سيب منطقك الحالي هنا (بس مهم يكون immutable)
  //     return prev;
  //   });

  //   if (group.type === "option" && Number(group.max) > 0) {
  //     requestAnimationFrame(() => newToggleGroup(gid, false));
  //   }
  // };
  const handleSelectCondiment = (group, condiment) => {
    const gid = String(group.id);
    const max = Number(group.max) || 0;

    // هنحدد هل لازم نقفل الجروب بعد التحديث
    let shouldClose = false;

    setSelectedItem((prev) => {
      const prevSelectedCondiments = prev.selectedCondiments || {};
      const groupSelected = prevSelectedCondiments[gid] || [];

      if (group.type === "option") {
        const updated = [{ ...condiment, quantity: 1 }];

        shouldClose = max > 0; // option غالبًا max=1

        const nextSelectedCondiments = {
          ...prevSelectedCondiments,
          [gid]: updated,
        };

        return {
          ...prev,
          selectedCondiments: nextSelectedCondiments,
          selectedCondimentsIds: [
            ...new Set(Object.values(nextSelectedCondiments).flat().map((c) => c.id)),
          ],
        };
      }

      const existing = groupSelected.find((c) => c.id === condiment.id);
      const totalInGroup = groupSelected.reduce(
        (sum, c) => sum + (Number(c.quantity) || 0),
        0
      );

      // لو هيضيف جديد وجروب له max ومُكتمل
      if (!existing && max > 0 && totalInGroup >= max) {
        return prev;
      }

      let updated;
      if (existing) {
        updated = groupSelected.filter((c) => c.id !== condiment.id);
      } else {
        updated = [...groupSelected, { ...condiment, quantity: 1 }];
      }

      const nextTotal =
        group.type === "extra"
          ? updated.reduce((sum, c) => sum + (Number(c.quantity) || 0), 0)
          : updated.length;

      shouldClose = max > 0 && nextTotal >= max;

      const nextSelectedCondiments = {
        ...prevSelectedCondiments,
        [gid]: updated,
      };

      return {
        ...prev,
        selectedCondiments: nextSelectedCondiments,
        selectedCondimentsIds: [
          ...new Set(Object.values(nextSelectedCondiments).flat().map((c) => c.id)),
        ],
      };
    });

    if (max > 0) {
      requestAnimationFrame(() => {
        if (shouldClose) newToggleGroup(gid, false);
      });
    }
  };


  const orderProps = {
    createOrderDialogOpen,
    setCreateOrderDialogOpen,
    handleCreateOrder,
    onSubmithandleCreateOrder,
    controlCreateOrder,
    registerCreateOrder,
    orderPaymenyOptions,
    orderSourceOptions,
    orderTypeOptions,
    selectStyles,
    theme,
    color,
    selectedOrderType,
    selectedAddress,
    branchOptions,
    selectedBranch,
    setSelectedBranchIdCreateOrder,
    setSelectedBranchPriceList,
    setSavedBranch,
    setSelectedBranchInSelected,
    setSelectedBranchName,
    setValueCreateOrder,
    showDateTime,
    setShowDateTime,
    handleDiscountValueChange,
    handleDiscountPercentageChange,
    discountValue,
    discountPercentage,
    couponInputRef,
    handleTextareaChange,
    setOrderNote,
    finalTotal,
    orderStatusOptions,
    lodaingCreateOrder,
    setSelectedOrderPaymeny,
    setOrderSourceSelected,
    setSelectedOrderType, setFocusCreateOrder
  };
  const itemProps = {
    isItemDialogOpen,
    setIsItemDialogOpen,
    selectedItem,
    setSelectedItem,
    counter,
    setCounter,
    language,
    note,
    setNote,
    totalExtrasPrices,
    totalOptionPrices,
    totalMainExtrasPrices,
    selectedUser,
    massegeNotSerachPhone,
    deliveryMethod,
    isBranchManuallySelected,
    massegeNotSelectedBranch,
    massegeInvaildToken,
    handleAddToCart,
    newOpenGroups,
    newToggleGroup,
    contentRefs,
    heights,
    setHeights,
    setNewOpenGroups,
    handleSelectCondiment,
    setIsOpenMainOption,
    setIsOpen,
    setIsOpenMainExtra, isItemLoading
  };
  const createSummary = {
    payment_method: selectedOrderPaymeny?.value ?? 1,
    notes: getValueCreateOrder("notes") ?? "",
    delivery_fees: Delivery ?? 0,
    sub_total: grandTotal ?? 0,
    tax_fees: vatAmount ?? 0,
    total: finalTotal ?? 0,
  };

  const handleSearchChannel = (code) => {
    setSearch(code);
    setPhone(code);
    refetch();
  };



  return (
    <div className="grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-2 mt-5">
      <RestaurantChangeAlert
        showRestaurantChangeAlert={showRestaurantChangeAlert}
        setShowRestaurantChangeAlert={setShowRestaurantChangeAlert}
        confirmRestaurantChange={confirmRestaurantChange}
      />
      <div className="order-2 rounded-lg lg:order-1 lg:col-span lg:-4">

        <Card className="p-2 rounded-lg shadow-md">
          <div className="relative min-w-[240px] mb-2">
            <span className="absolute -translate-y-1/2 top-1/2 left-2">
              <Search className="w-4 h-4 text-gray-500" />
            </span>
            <Input
              type="text"
              placeholder="Search"
              className="pl-7 text-important "
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={errorMenu || isLoadingMenu || !isOnline}
            />


            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute text-xs font-bold -translate-y-1/2 top-1/2 right-2 text-important"
              >
                ✕
              </button>
            )}
          </div>


          <div>
            <div className={`flex gap-2 flex-wrap
          ${isOnline && !isLoadingMenu && !errorMenu && filteredSections.length > 0 ? "border-b pb-1 mt-3" : ""}
             `} >

              <StatusHandler
                isOnline={isOnline}
                isLoading={isLoadingMenu}
                error={errorMenu}
                isEmpty={menu?.empty === true}
                emptyMessage={menu?.messageRes || "No menu found"}
                loadingMessage="Loading menu"
                errorMessage="Error loading menu"
              >
                {filteredSections.map((section) => (
                  <button
                    key={section.id}

                    className={`px-[4px] py-[4px] mb-1 text-sm font-medium rounded-md transition-all duration-300 
                     text-[18px]        
    max-3xl:text-[17px]
    max-2xl:text-[14px]
    max-xl:text-[13px]
    max-lg:text-[12px]
    max-md:text-[11px]
    max-sm:text-[12px]
              ${activeSection === section.id
                        ? "bg-black text-white"
                        : "bg-gray-200 text-gray-600 hover:bg-gray-300 hover:text-black"
                      }`}
                    onClick={() => setActiveSection(section.id)}
                  >
                    {language === "en" ? section.name_en : section.name_ar}
                  </button>
                )
                )}
              </StatusHandler>

            </div>
          </div>
          {isOnline && (
            <InfiniteScroll
              dataLength={visibleItems}
              next={fetchMoreData}
              hasMore={visibleItems < displayedItems.length}
              loader={<h4 className="p-4 text-center">Loading...</h4>}
            >
              {/* <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"> */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2 mt-[6px]">
                {displayedItems.slice(0, visibleItems).map((item) => (
                  <CardItem
                    key={item.id}
                    item={item}
                    language={language}
                    handleItemClick={handleItemClick}
                    placeholderImg={placeholderImg}
                    items={items}
                    errorMenu={errorMenu}
                  />
                ))}
              </div>
            </InfiniteScroll>
          )}
          {isItemDialogOpen && (
            <ItemDialog {...itemProps}
            />
          )}
          <>
            {isNewUserDialogOpen && (
              <NewUserDialog
                isNewUserDialogOpen={isNewUserDialogOpen}
                setIsNewUserDialogOpen={setIsNewUserDialogOpen}
                selectedAddressType={selectedAddressType}
                areasOptions={areasOptions}
                handleChangeArea={handleChangeArea}
                theme={theme}
                color={color}
                setLoading={setLoading}
                token={token}
                apiBaseUrl={apiBaseUrl}
                editAddressType={editAddressType}
                setCustomAddressName={setCustomAddressName}
                setSelectedAddressType={setSelectedAddressType}
              />
            )}

            {isNewAddressDialogOpen && (
              <NewAddressDialog
                isNewAddressDialogOpen={isNewAddressDialogOpen}
                setIsNewAddressDialogOpen={setIsNewAddressDialogOpen}
                setIsNewUserDialogOpen={setIsNewUserDialogOpen}
                addAddressType={addAddressType}
                areasOptions={areasOptions}
                handleChangeArea={handleChangeArea}
                theme={theme}
                color={color}
                setLoading={setLoading}
                selectedUser={selectedUser}
                token={token}
                phone={phone}
                setaddAddressType={setaddAddressType}
                QueryClient={queryClient}
                selectedAddressType={selectedAddressType}
                apiBaseUrl={apiBaseUrl}
                refetch={refetch}
              />
            )}
            <LastOrdersDialog selectedUser={selectedUser}
              iSLastOrderDialogOpen={iSLastOrderDialogOpen}
              setLastOrderDialogOpen={setLastOrderDialogOpen}
              handleReorder={handleReorder}
              isLoading={isLoading}
              error={error}
              isOnline={isOnline}
            />

          </>
        </Card>
      </div>

      <div className="flex flex-col order-1 gap-2 lg:order-2">

        {restaurantsSelect?.length > 1 && !isEditMode && (
          <>
            {restaurantsSelect.length === 2 ? (
              <div className="flex justify-center w-full">
                <div className="flex w-full max-w-md gap-3">
                  {restaurantsSelect.map((restaurant) => (
                    <Button
                      key={restaurant.value}
                      onClick={() => handleRestaurantChange(restaurant)}
                      className={`flex-1 mb-0 border-[1.5px] text-center transition-colors 
    ${selectedRestaurantId === restaurant.value
                          ? "border-primary text-white bg-primary bg hover:text-  "
                          : ` border-black text-black  hover:border-primary hover:text-black dark:text-gray-300  dark:border-white dark:hover:border-primary`
                        }`}
                      variant="outline" color="orange"
                      size="md"
                    >
                      {restaurant.label}
                    </Button>
                  ))}
                </div>
              </div>

            ) : (
              <Select
                placeholder="Select Restaurant"
                className="mb-0 react-select"
                classNamePrefix="select"
                options={restaurantsSelect}
                value={restaurantsSelect.find(
                  (option) => option.value === selectedRestaurantId
                )}
                onChange={handleRestaurantChange}
                styles={selectStyles(theme, color)}
              />
            )}
          </>
        )}

        <Card
          className={`  shadow-m rounded-lg w-full ${selectedUser?.user_name ? "pt-2 px-3" : "py-2 px-3"} `}>
          <div className="flex items-center justify-between gap-1 ">
            <>
              <div className="relative flex-grow">
                <span className="absolute flex items-center space-x-2 -translate-y-1/2 top-1/2 right-2">
                  <Search
                    className="w-4 h-4 cursor-pointer text-important"
                    disabled={!isOnline || isEditMode}
                    onClick={() => handleSearch(String(search).trim() === "1012")}
                  />
                  {search && (
                    <button
                      onClick={handleClear}
                      disabled={isEditMode}
                      className="text-xs font-bold text-important"
                    >
                      ✕
                    </button>
                  )}
                </span>

                <Input
                  type="text"
                  ref={searchInputRef}
                  placeholder="Enter phone number"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleKeyPress}
                  className="w-full  text-important"
                  // placeholder:text-[2px]
                  // placeholder:max-2xl:text-[10px] 
                  // placeholder:max-xl:text-xs
                  // placeholder:max-lg:text-[11px]
                  // placeholder:max-md:text-[10px]
                  disabled={isEditMode || !isOnline}
                />
              </div>

              <div className="flex gap-1">
                <Button
                  onClick={handleNewUserClick}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "8px 16px",
                    borderRadius: "4px",
                    border: "none",
                    backgroundColor: "#007bff",
                    color: "#fff",
                    cursor: "pointer",
                    transition: "background-color 0.3s",
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.backgroundColor = "#0056b3")
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.backgroundColor = "#007bff")
                  }
                  disabled={isEditMode || !isOnline}
                >
                  {/* <Admin /> <FaPlus className="text-xs m" /> */}
                  <UserPlus className="w-5 h-5" />
                </Button>
                <Button
                  //  className="bg-transparent"
                  onClick={handleAutoSearch}
                  disabled={isEditMode || !isOnline || isAutoSearching || isFetchingUserDataForSerach || (search === "1012" && selectedUser)}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.backgroundColor = "#1e7e34")
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.backgroundColor = "#28a745")
                  }
                >

                  {isAutoSearching ? "Talabat" : "Talabat"}

                </Button>
              </div>
            </>
          </div>

          {showUserWarningDialog && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
              onClick={() => setShowUserWarningDialog(false)}
            >
              <div
                className="w-full max-w-sm p-6 text-center bg-white rounded-lg shadow-md"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 text-5xl text-yellow-500">⚠️</div>
                <p className="mb-4 text-gray-700">
                  Please select a user before choosing an item.
                </p>
                <Button
                  onClick={() => setShowUserWarningDialog(false)}
                  className="px-4 py-2 rounded  text-important"
                >
                  OK
                </Button>
              </div>
            </div>
          )}
          {showBranchWarningDialog && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
              onClick={() => setShowBranchWarningDialog(false)}
            >
              <div
                className="w-full max-w-sm p-6 text-center bg-white rounded-lg shadow-md"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 text-5xl text-yellow-500">⚠️</div>
                <p className="mb-4 text-gray-700">
                  Please select a branch before choosing an item.
                </p>
                <Button
                  onClick={() => setShowBranchWarningDialog(false)}
                  className="px-4 py-2 rounded  text-important"
                >
                  OK
                </Button>
              </div>
            </div>
          )}


          {isOpenUserData && hasSearched && isOnline ? (
            <StatusHandler
              isOnline={isOnline}
              isLoading={isLoadingUserDataForSerach || showManualLoading}
              isEmpty={selectedUser?.success === false && selectedUser?.message}
              error={errorUserDataForSearch}
              emptyMessage={selectedUser?.message}
              loadingMessage={`Loading user`}
              errorMessage={`Error loading user`}
            >
              {selectedUser && hasSearched && (
                <div className="py-2 mt-2 rounded-md">

                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{selectedUser?.user_name}</h3>
                    <Button
                      disabled={isEditMode}
                      className="border border-primary"
                      onClick={() => setOpenEditDialog(true)}
                      variant="outline"
                      color="orange"
                      size="md"
                    >
                      <FiEdit className="w-4 h-4 text-important" />
                    </Button>
                  </div>


                  <div className="flex flex-col gap-2 ">
                    <p className="text-important">Phone: {selectedUser?.phone}</p>
                    {selectedUser?.phone2 && (
                      <p className="text-important">Phone2: {selectedUser?.phone2}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 my-2">
                    <p className="text-important">
                      Orders Count: {selectedUser?.orders_count}
                    </p>
                    <p className="text-important">Points: {selectedUser?.user?.points}</p>
                  </div>
                  {selectedUser?.user?.note && (
                    <p className="text-important">
                      comment: {selectedUser?.user?.note}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 text-important">
                    <p>
                      Last Order: {lastOrder?.created_at?.split(" ")[0] || "No orders found"}
                    </p>

                    <div className="flex ">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              disabled={isEditMode}
                              onClick={() => setLastOrderDialogOpen(true)}
                              className="border border-primary"
                              variant="outline"
                              color="orange"
                              size="md"
                            >
                              <FaHistory className="w-4 h-4 text-important" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">
                            <p className="text-important">Last orders</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                </div>
              )}
            </StatusHandler>
          ) : null}
        </Card>

        {selectedUser?.id && !(isLoadingUserDataForSerach || showManualLoading) && isOnline && (
          <>
            <Card className={`w-full mt-0 ${isOpenAddress ? "pt-3 px-3" : "py-3 px-3"} `}>
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setIsOpenAddress(!isOpenAddress)}
              >
                {deliveryMethod === "delivery" && selectedAddress && (
                  <div className="mt- ">
                    <p className="text-sm">{selectedAddress?.address1}</p>
                  </div>
                )}
                {deliveryMethod === "pickup" && (
                  <div>
                    <p className="text-sm">
                      Pickup
                      {selectedBranchName ? `- ${selectedBranchName}` : ""}
                    </p>
                  </div>
                )}
                <span className="ml-auto">
                  {isOpenAddress ? <FaChevronUp /> : <FaChevronDown />}
                </span>
              </div>

              {isOpenAddress && selectedUser?.id && (
                <div className="mt-2 rounded-md">
                  <div className="flex items-center justify-between gap-4 ">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <input
                          type="radio"
                          id="delivery"

                          checked={deliveryMethod === "delivery"}
                          onChange={() => setDeliveryMethod("delivery")}
                        />
                        <label htmlFor="delivery" className="cursor-pointer">Delivery</label>
                      </div>
                      <div className="flex items-center gap-1">
                        <input
                          type="radio"
                          id="pickup"
                          checked={deliveryMethod === "pickup"}
                          onChange={() => setDeliveryMethod("pickup")}
                        />
                        <label htmlFor="pickup" className="cursor-pointer">Pickup</label>
                      </div>
                    </div>

                    <Button
                      size='sm'
                      className="my3"
                      onClick={() => setIsNewAddressDialogOpen(true)}
                      disabled={isEditMode}
                    >
                      <FaPlus className="text-xs m" />
                    </Button>
                  </div>

                  {deliveryMethod === "delivery" ? (
                    <div className="my-2">
                      {selectedAddressArray?.length > 0 && (
                        <h4 className="my-2 font-medium">Address:</h4>
                      )}
                      {selectedAddressArray?.map((address) => (
                        <div
                          key={address.id}
                          className="flex items-center justify-between gap-2"
                        >
                          {/* الجزء اللي عايزينه clickable */}
                          <label
                            htmlFor={address.id}
                            className="flex items-center flex-1 gap-2 mb-3 cursor-pointer last:mb-0"
                            onClick={() => {
                              setSelectedAddress(address);
                              setAddressWasManuallySelected(true);
                            }}
                          >
                            <input
                              type="radio"
                              id={address.id}
                              checked={selectedAddress?.id === address.id}
                              readOnly
                            />
                            {/* <span>{address.address_name}</span> */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span>{address.address_name}</span>

                              {deliveryMethod === "delivery" &&
                                selectedAddress?.id === address.id &&
                                (!selectedAddress?.branch || selectedAddress.branch.length === 0) && (
                                  <span className="text-sm text-red-500">
                                    no branches linked to this address
                                  </span>
                                )}
                            </div>
                          </label>

                          {/* الأزرار */}
                          <div className="flex gap-2 mb-3 ml-auto">
                            <button
                              onClick={() => handleEditAddress(address)}
                              disabled={isEditMode}
                              className={`${isEditMode ? "opacity-[0.5]" : ""}`}
                            >
                              <FiEdit className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={isEditMode}
                              onClick={(e) => {
                                e.stopPropagation();
                                setAddressToDelete(address);
                                setOpenDeleteAddress(true);
                              }}
                              className={`flex items-center text-red-500 gap-[2px] ${isEditMode ? "opacity-[0.5]" : ""
                                }`}
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}

                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 lg:flex-row lg:items-center ">
                      <Select
                        className="w-full my-2 react-select"
                        classNamePrefix="select"
                        options={branchOptions}
                        onChange={handleSelectChangeBranches}
                        placeholder="Branches"
                        styles={selectStyles(theme, color)}
                        value={selectedBranchInSelected}
                      />
                      {showAlertBranch && (
                        <ShowAlertBranchAlert
                          showAlertBranch={showAlertBranch}
                          setShowAlertBranch={setShowAlertBranch}
                          handleCancelChange={handleCancelChange}
                          handleConfirmChange={handleConfirmChange} />
                      )}
                    </div>
                  )}



                </div>
              )}
            </Card>
          </>
        )}

        {openDeleteAddress && (
          <DeleteAddressAlert
            open={openDeleteAddress}
            setOpen={setOpenDeleteAddress}
            address={addressToDelete}
            handleDeleteAddress={handleDeleteAddress}
            lodaingEditDeletedAddress={lodaingEditDeletedAddress}
            isEditMode={isEditMode}
          />
        )}

        {filteredCartItems.length > 0 && cartItems.length > 0 && isOnline && (
          <>
            <Card className="w-full p-2 mt-0">
              {cartItems.filter(item => !(item.isOld && item.quantity === 0)).map((item, index) => {
                const extrasTotal =
                  item.selectedMainExtras?.reduce(
                    (sum, extra) =>
                      sum + parseFloat(extra?.price_en || 0),
                    0
                  ) || 0;
                const nonOptionGroupIds = new Set(
                  (item.itemGroups || [])
                    .filter((g) => g?.type !== "option")
                    .map((g) => String(g.id))
                );


                const getDisplayCondiments = (item) => {
                  const sc = item?.selectedCondiments || {};
                  const groups = Array.isArray(item?.itemGroups) ? item.itemGroups : [];
                  if (groups.length > 0 && sc && typeof sc === "object" && !Array.isArray(sc)) {
                    const all = [];

                    for (const g of groups) {
                      const gid = String(g.id);

                      // ساعات بتكون المخازن بمفتاح رقم أو سترينج
                      const arr = Array.isArray(sc[gid]) ? sc[gid] : Array.isArray(sc[g.id]) ? sc[g.id] : [];

                      if (Array.isArray(arr)) {
                        all.push(
                          ...arr.map((c) => ({
                            groupId: g.id,
                            groupName: g.group_name,
                            id: c?.id,
                            name: c?.name,
                            price: Number(c?.price) || 0,
                            quantity: Number(c?.quantity) || 1,
                          }))
                        );
                      }
                    }

                    return all;
                  }

                  if (Array.isArray(item?.size_condiments) && item.size_condiments.length > 0) {
                    return item.size_condiments.map((c) => ({
                      id: c?.condiment_id,
                      name: c?.condiment_info?.name ?? c?.condiment_info?.name_en ?? "",
                      price: Number(c?.price) || Number(c?.condiment_info?.price) || 0,
                      quantity: Number(c?.count) || 1,
                    }));
                  }

                  return [];
                };


                let displayCondiments = getDisplayCondiments(item);

                const displayTotal = getCartItemTotal(item);
                const isLowestPrice =
                  lowestCartTotal.lowest !== null &&
                  !lowestCartTotal.allEqual &&
                  Math.abs(displayTotal - lowestCartTotal.lowest) < 0.0001;


                return (
                  <div key={item.cartId} className="p-2 ">
                    <div className="flex justify-between gap-2 mb-1">
                      <span className="text-center break-words whitespace-nowrap overflow-hidden text-[14px] font-semibold">
                        {item.selectedInfo || item.name}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {item.price.toFixed(2)}
                        <span>EGP</span>
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 mt-1 text-xs text-gray-700 dark:text-gray-300">

                      {displayCondiments.map((condiment) => (
                        <div key={`${item.cartId}-${condiment.id}`} className="flex items-center justify-between">
                          <span>{condiment.name}</span>
                          <span className="flex items-center gap-2">
                            {condiment.quantity > 1 && (
                              <span> {`x${condiment.quantity} `}</span>
                            )}
                            {Number(condiment.price).toFixed(2)} EGP
                          </span>
                        </div>
                      ))}


                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="w-full mt-2">
                        <Input
                          type="text"
                          value={item.note || ""}
                          onChange={(e) => handleNoteChange(e, item.cartId)}

                          placeholder="No note added"

                        />
                      </div>
                      <div className="flex items-center">
                        <button
                          onClick={() =>
                            handleDecreaseTable(item.cartId)
                          }
                          className="text-gray-800 dark:text-gray-200 hover:text-gray-600 dark:hover:text-gray-400"
                        >
                          -
                        </button>

                        <input
                          type="number"
                          step="0.001"
                          value={item.quantity}
                          onChange={(e) => {
                            let value = parseFloat(e.target.value);
                            if (isNaN(value) || value < 1) {
                              value = 1;
                            }
                            setCartItems((prevItems) =>
                              prevItems.map((i) =>
                                i.cartId === item.cartId
                                  ? {
                                    ...i,
                                    quantity: value,
                                    total: value * i.price,
                                  }
                                  : i
                              )
                            );
                            // if (!isNaN(value) && value >= 0.1) {
                            // }
                          }}
                          className="w-12 text-center border border-gray-300 rounded-[6px] mx-1"
                        />

                        <button
                          onClick={() =>
                            handleIncreaseTable(item.cartId)
                          }
                          className="text-gray-800 dark:text-gray-200 hover:text-gray-600 dark:hover:text-gray-400"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className={`${subdomain !== "thm" ? "" : "mt-1"} flex ml-1 items-center`} >
                        <button
                          size="icon"
                          onClick={() => handleEditItem(item)}
                          className="text-gray-800 dark:text-gray-200 hover:text-gray-600 dark:hover:text-gray-400"
                        >
                          <FiEdit className="mr-3 text-l" />
                        </button>
                        <DeleteItemFromCartAlert handleRemoveItem={handleRemoveItem} item={item} />
                      </div>

                      {subdomain === "thm" ? (
                        <span>
                          {displayTotal.toFixed(2)} EGP
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <label className="flex items-center gap-1 text-xs cursor-pointer">
                            <Input
                              className="cursor-pointer"
                              type="checkbox"
                              checked={Boolean(item?.free)}
                              onChange={(e) => {
                                const isFree = e.target.checked;
                                setCartItems((prevItems) =>
                                  prevItems.map((cartItem) =>
                                    cartItem.cartId === item.cartId
                                      ? { ...cartItem, free: isFree }
                                      : cartItem
                                  )
                                );
                              }}
                            />
                            <span>Free</span>
                          </label>

                          {isLowestPrice ? (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="text-primary">
                                    {displayTotal.toFixed(2)} EGP
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                  <p className="text-important">Lowest price</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          ) : (
                            <span>
                              {displayTotal.toFixed(2)} EGP
                            </span>
                          )}
                        </span>
                      )}

                    </div>
                    {index !== cartItems.length - 1 && cartItems.length > 1 && filteredCartItems.length > 1 && (
                      <div className="mt-1 border-b border-gray-500"></div>
                    )}
                  </div>
                );
              })}
            </Card>
          </>
        )}


        {cartItems.length > 0 && isOnline && (
          <>
            <Card className="w-full p-2 rounded-lg shadow-md">
              {cartItems.length > 0 && (
                <>
                  <Card title="Bordered Tables">
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="text-important">
                            subtotal
                          </TableCell>
                          <TableCell className="text-important">
                            {/* {cartItems?.length || 0} */}
                            {cartItems.filter(item => item.quantity > 0 && !item.free).length}
                          </TableCell>
                          <TableCell className="text-important">
                            {grandTotal.toFixed(2)} EGP
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-important">
                            Discount
                          </TableCell>
                          <TableCell className="text-important">
                            0%
                          </TableCell>
                          <TableCell className="text-important">
                            0
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-important">
                            Delivery
                          </TableCell>
                          <TableCell></TableCell>
                          <TableCell className="text-important">
                            {cartItems.some(item => item.quantity > 0) ? (Delivery || 0) : 0} EGP

                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-important">
                            VAT
                          </TableCell>
                          <TableCell className="text-important">
                            {cartItems.some(item => item.quantity > 0) ? `${Tax || 0}%` : "0%"}

                          </TableCell>
                          <TableCell className="text-important">
                            {cartItems.some(item => item.quantity > 0) && Tax > 0
                              ? ((grandTotal + Delivery) * taxCalc).toFixed(2)
                              : 0}

                          </TableCell>
                        </TableRow>
                      </TableBody>
                      <TableFooter className="border-t bg-default-100 border-default-300">
                        <TableRow>
                          <TableCell
                            colSpan="2"
                            className="text-sm font-semibold text-important"
                          >
                            Total
                          </TableCell>
                          <TableCell className="text-sm font-semibold text-right text-important">
                            {cartItems.some(item => item.quantity > 0) ? `${totalAmount?.toFixed(2) || 0}` : "0"} EGP
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    </Table>
                  </Card>

                  <CreateOrderDialog {...orderProps} />
                  {isTestEnv ? (
                    <CancelOrderAlertWithVoid
                      handleCacelOrder={handleCacelOrder}
                      setCreateOrderDialogOpen={setCreateOrderDialogOpen}
                      handleVoidItems={handleVoidItems}
                      isEditMode={isEditMode}
                      loadingVoid={loadingVoid}
                      cartItems={cartItems}
                      createSummary={createSummary}
                      isCheckoutDisabledBecauseNoBranches={isCheckoutDisabledBecauseNoBranches}

                    />
                  ) : (
                    <CancelOrderAlertWithoutVoid
                      handleCacelOrder={handleCacelOrder}
                      setCreateOrderDialogOpen={setCreateOrderDialogOpen}
                      handleVoidItems={handleVoidItems}
                      isEditMode={isEditMode}
                      loadingVoid={loadingVoid}
                      cartItems={cartItems}
                      createSummary={createSummary}
                      isCheckoutDisabledBecauseNoBranches={isCheckoutDisabledBecauseNoBranches}

                    />
                  )}

                </>
              )}
            </Card>
          </>
        )}
      </div>
      <>
        {openEditDialog && (
          <EditUserDialog
            openEditDialog={openEditDialog}
            setOpenEditDialog={setOpenEditDialog}
            selectedUser={selectedUser}
            selectedAddress={selectedAddress}
            setSelectedAddress={setSelectedAddress}
            setValueEdit={setValueEdit}
            setFocusEdit={setFocusEdit}
            handleSubmitEdit={handleSubmitEdit}
            registerEdit={registerEdit}
            errorsEdit={errorsEdit}
            lodaingEditUserData={lodaingEditUserData}
            setLodaingEditUserData={setLodaingEditUserData}
            token={token}
            apiBaseUrl={apiBaseUrl}
            refetch={refetch}
          />
        )}


        <EditAddressDialog
          openEditAddressDialog={openEditAddressDialog}
          setOpenEditAddressDialog={setOpenEditAddressDialog}
          color={color}
          theme={theme}
          areasOptions={areasOptions}
          handleChangeArea={handleChangeArea}
          token={token}
          phone={phone}
          queryClient={queryClient}
          setCustomAddressName={setCustomAddressName}
          seEditAddressType={seEditAddressType}
          selectedEditAddress={selectedEditAddress}
          editAddressType={editAddressType}
          customAddressName={customAddressName}
          apiBaseUrl={apiBaseUrl}
          refetch={refetch}
        />
      </>
    </div>

  );
}

export default CreateOrder;

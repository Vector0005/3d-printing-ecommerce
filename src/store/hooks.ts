import { useDispatch, useSelector } from 'react-redux';
import type { TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './index';

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Custom hooks for common state selections
export const useCart = () => useAppSelector((state) => state.cart);
export const useUser = () => useAppSelector((state) => state.user);
export const useProducts = () => useAppSelector((state) => state.products);

// Custom hooks for specific cart operations
export const useCartItems = () => useAppSelector((state) => state.cart.items);
export const useCartTotal = () => useAppSelector((state) => state.cart.total);
export const useCartItemCount = () => useAppSelector((state) => state.cart.itemCount);
export const useIsCartOpen = () => useAppSelector((state) => state.cart.isOpen);

// Custom hooks for user state
export const useCurrentUser = () => useAppSelector((state) => state.user.currentUser);
export const useIsAuthenticated = () => useAppSelector((state) => state.user.isAuthenticated);
export const useUserPreferences = () => useAppSelector((state) => state.user.currentUser?.preferences);

// Custom hooks for products state
export const useFilteredProducts = () => useAppSelector((state) => state.products.filteredItems);
export const useCurrentProduct = () => useAppSelector((state) => state.products.currentProduct);
export const useProductFilters = () => useAppSelector((state) => state.products.filters);
export const useProductCategories = () => useAppSelector((state) => state.products.categories);
export const useSearchQuery = () => useAppSelector((state) => state.products.searchQuery);
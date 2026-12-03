import { createContext, useContext } from "react";

/** Shared app state + actions, provided by pages/Dashboard.jsx */
export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

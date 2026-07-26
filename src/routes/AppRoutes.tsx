import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { MainLayout } from "@/layouts/MainLayout";

const HomePage = lazy(() => import("@/features/home/HomePage").then((module) => ({ default: module.HomePage })));
const DestinationsPage = lazy(() => import("@/features/destinations/DestinationsPage").then((module) => ({ default: module.DestinationsPage })));
const DestinationDetailsPage = lazy(() => import("@/features/destinations/DestinationDetailsPage").then((module) => ({ default: module.DestinationDetailsPage })));
const ExperiencesPage = lazy(() => import("@/features/experiences/ExperiencesPage").then((module) => ({ default: module.ExperiencesPage })));
const PlannerPage = lazy(() => import("@/features/planner/PlannerPage").then((module) => ({ default: module.PlannerPage })));
const ItineraryPage = lazy(() => import("@/features/itinerary/ItineraryPage").then((module) => ({ default: module.ItineraryPage })));
const BookingsPage = lazy(() => import("@/features/bookings/BookingsPage").then((module) => ({ default: module.BookingsPage })));
const WishlistPage = lazy(() => import("@/features/profile/WishlistPage").then((module) => ({ default: module.WishlistPage })));
const ProfilePage = lazy(() => import("@/features/profile/ProfilePage").then((module) => ({ default: module.ProfilePage })));
const SearchResultsPage = lazy(() => import("@/features/search/SearchResultsPage").then((module) => ({ default: module.SearchResultsPage })));
const AuthPage = lazy(() => import("@/features/auth/AuthPage").then((module) => ({ default: module.AuthPage })));
const JournalPage = lazy(() => import("@/pages/JournalPage").then((module) => ({ default: module.JournalPage })));
const AboutPage = lazy(() => import("@/pages/AboutPage").then((module) => ({ default: module.AboutPage })));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((module) => ({ default: module.NotFoundPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return <div className="page-top site-container min-h-[70vh] py-16" aria-label="Loading page"><div className="skeleton h-7 w-28 rounded" /><div className="skeleton mt-5 h-16 max-w-2xl rounded-xl" /><div className="skeleton mt-10 h-[420px] rounded-[28px]" /></div>;
}

export function AppRoutes() {
  return <Suspense fallback={<RouteFallback />}><ScrollToTop /><Routes><Route element={<MainLayout />}><Route index element={<HomePage />} /><Route path="destinations" element={<DestinationsPage />} /><Route path="destinations/:slug" element={<DestinationDetailsPage />} /><Route path="experiences" element={<ExperiencesPage />} /><Route path="planner" element={<PlannerPage />} /><Route path="itinerary" element={<ItineraryPage />} /><Route path="bookings" element={<BookingsPage />} /><Route path="wishlist" element={<WishlistPage />} /><Route path="profile" element={<ProfilePage />} /><Route path="search" element={<SearchResultsPage />} /><Route path="blog" element={<JournalPage />} /><Route path="blog/:slug" element={<JournalPage />} /><Route path="about" element={<AboutPage />} /><Route path="*" element={<NotFoundPage />} /></Route><Route path="login" element={<AuthPage key="login" mode="login" />} /><Route path="signup" element={<AuthPage key="signup" mode="signup" />} /><Route path="register" element={<AuthPage key="register" mode="signup" />} /><Route path="forgot-password" element={<AuthPage key="forgot" mode="forgot" />} /><Route path="verify-otp" element={<AuthPage key="otp" mode="otp" />} /><Route path="reset-password" element={<AuthPage key="reset" mode="reset" />} /></Routes></Suspense>;
}

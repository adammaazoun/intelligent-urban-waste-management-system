import { useState } from "react";

// handle switching between form pages with transition effect
export default function useFormNavigation(initialPage: number = 1) {
  const [page, setPage] = useState(initialPage);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleNext = (nextPage: number) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setPage(nextPage);
      setIsTransitioning(false);
    }, 100);
  };

  const handleBack = (prevPage: number) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setPage(prevPage);
      setIsTransitioning(false);
    }, 100);
  };

  return {
    page,
    isTransitioning,
    handleNext,
    handleBack,
  };
}

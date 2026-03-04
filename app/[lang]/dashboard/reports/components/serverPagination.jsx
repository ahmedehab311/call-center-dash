import PaginationAllItems from "@/app/[lang]/components/Pagination";

function ServerPagination({
  totalCount,
  currentPage,
  setCurrentPage,
  pageCount,
  isLoading,
}) {
  const fakeItems = totalCount > 0 ? [1] : [];

  return (
    <PaginationAllItems
      currentItems={fakeItems}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      pageCount={pageCount}
      isLoading={isLoading}
    />
  );
}

export default ServerPagination;
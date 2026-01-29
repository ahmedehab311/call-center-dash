import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { useEffect } from "react";
import { BASE_URL } from "@/api/BaseUrl";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from "@/components/ui/CardSections";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import StatusHandler from "@/lib/StatusHandler";
import { useSession } from "@/provider/SessionContext";
import { ReactSortable } from "react-sortablejs";
import { Responsive, WidthProvider } from "react-grid-layout";
function CardGridRenderer({
  currentItems,
  isLoading,
  error,
  localStatuses,
  trans,
  isLoadingStatus,
  handleDefault,
  handleRestore,
  isSettingLoading,
  subdomain,
  handleViewEdit,
  handleDelete,
  handleEnter,
  handlechangeStatus,
  labelLoading,
  isDefaultForMenu,
  offset,
  filteredSections,
  setFilteredSections, 
  navigate,
}) {
  const isOnline = useOnlineStatus();

  const { handleInvalidToken } = useSession();

  // useEffect(() => {
  //   if (error?.message === "Invalid token") {
  //     handleInvalidToken();
  //   }
  // }, [error, handleInvalidToken]);

  const truncateDescription = (description, maxLength = 50) => {
 
    if (!description) return "";
    return description.length > maxLength
      ? description.slice(0, maxLength) + "..."
      : description;
  };
  const getStatus = (section) => {
    if (section.id in localStatuses) return localStatuses[section.id];
    return !!section.status;
  };


  return (
    <div>
      <StatusHandler
        isOnline={isOnline}
        isLoading={isLoading}
        error={error}
        isEmpty={!currentItems || currentItems.length === 0}
        emptyMessage={`No ${labelLoading} found`}
        loadingMessage={`Loading ${labelLoading}`}
        errorMessage={`Error loading ${labelLoading}`}
      >
        {Array.isArray(currentItems) && currentItems.length > 0 && (
          <ReactSortable
            list={currentItems}
            setList={(newList) => {
              const updated = [...filteredSections];
              updated.splice(offset, currentItems.length, ...newList);
              setFilteredSections(updated);
            }}
            group="groupName"
            animation={500}
            delayOnTouchStart={true}
            delay={3}
            className="grid grid-cols-1 gap-6 p-4 md:grid-cols-2 lg:grid-cols-4 "
          >

            {currentItems.map((section) => (
              <div key={section.id} className="border border-gray-200 card bg-popover dark:border-none">
                <div className="mb-2 font-bold cursor-move drag-handle">
                  <CardHeader imageUrl={`${BASE_URL()}/${subdomain}/${section.image}`} />
                </div>
                <CardContent
                  sectionName={section?.name_en}
                  description={truncateDescription(section?.description_en, 80)}
                  isActive={getStatus(section)}
                  onChangeStatus={() => handlechangeStatus(section.id)}
                  isSection={true}
                  className="card-content"
                  trans={trans}
                  deletedAt={section?.actions?.deletedAt}
                  isLoading={isLoadingStatus}
                  isSettingLoading={isSettingLoading}
                />
                <CardFooter
                  sectionName={section?.name}
                  onViewEdit={() => handleViewEdit(section.id)}
                  onDelete={() => handleDelete(section.id)}
                  onRestore={() => handleRestore(section.id)}
                  onEnter={() => handleEnter(section.id)}
                  isActiveDefault={() => handleDefault(section.id)}
                  isDefaultForMenu={isDefaultForMenu}
                  isSection={true}
                  trans={trans}
                  isLoading={isLoadingStatus}
                  isDefault={section?.default}
                  deletedAt={section?.deleted_at}
                  isSettingLoading={isSettingLoading}
                  navigate={navigate}
                />
              </div>
            ))}
          </ReactSortable>


        )}
      </StatusHandler>

    </div>
  );
}

export default CardGridRenderer;

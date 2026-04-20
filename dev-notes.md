# Development Notes - Gift Cards Group Filter Implementation

## Overview
Added a group filter feature to the GiftCards page that allows users to filter cards by card group with associated UI controls and state management.

## Components Involved

### 1. **Backend Proxy Route** (`/app/api/sections/route.js`)
- **Purpose**: API proxy that forwards requests to the backend service
- **Changes**: Added support for `group_name` query parameter
  - Extracted `group_name` from URL search params
  - Conditionally added it to the outgoing API request URL
- **Pattern**: Uses URL construction pattern already established for `page`, `pageSize`, `restaurantId`, `areaId`

### 2. **API Hooks Layer** (`/app/[lang]/dashboard/sections/apisSection.js`)

#### Function: `fetchAllSections()`
- **Purpose**: Async function to fetch paginated gift cards data
- **Changes**: 
  - Added `groupName` parameter
  - Conditionally appends `group_name` to the fetch URL when provided
- **Current Query Parameters**:
  - `apiBaseUrl`, `token`, `name`, `systemName` (base)
  - `restaurantId`, `areaId` (conditional filters)
  - `page`, `page_size` (pagination)
  - `group_name` (new group filter)

#### Hook: `useSections()`
- **Purpose**: React Query wrapper for `fetchAllSections()`
- **Changes**:
  - Destructured `groupName` from options object
  - Added `groupName` to queryKey array (enables cache invalidation on group change)
  - Passed `groupName` to `fetchAllSections()` call
- **Behavior**: Cache auto-invalidates when `groupName` changes

#### New Function: `fetchCardGroups()`
- **Purpose**: Fetch available group names from backend
- **API Endpoint**: `gift-cards/groups`
- **Response Format**: Expects `data.response.data.data` array of group strings
- **Error Handling**: Validates for "invalid token" error, throws to trigger auth flow

#### New Hook: `useCardGroups()`
- **Purpose**: React Query wrapper for `fetchCardGroups()`
- **Query Key**: `["CardGroups", apiBaseUrl, token]`
- **Caching**: 30-second stale time, 5-minute garbage collection
- **Auto-Refetch**: On mount and reconnect, not on window focus

### 3. **GiftCards Page Component** (`/app/[lang]/dashboard/gift-cards/page.js`)

#### State Management
- **New State**: `selectedGroup` - tracks currently selected group filter (empty string = no filter)
- **State Setter**: `setSelectedGroup()` - updates when user selects/clears group

#### UI Components
- **Select Component**: Radix UI Select wrapper from `/components/ui/select.jsx`
  - Displays available groups fetched from backend
  - Shows "Filter by group" placeholder
  - "No groups available" fallback message
- **Clear Button**: X icon button that appears when group is selected
  - Clicking resets `selectedGroup` to empty string
  - Visual indicator of active filter

#### Effects
- **New Effect**: `useEffect(() => { setCurrentPage(0) }, [selectedGroup])`
  - Resets pagination to page 0 when group changes
  - Prevents showing stale pagination indexes
  - Ensures data consistency on filter change

#### Integration Points
1. **Data Flow**:
   ```
   User selects group → setSelectedGroup() 
   → grouped name in useSections() options 
   → groupName added to query key 
   → cache invalidation triggers refetch 
   → fetchAllSections(groupName) called 
   → backend /api/sections adds group_name param 
   → filtered results returned
   ```

2. **Coexistence with Existing Features**:
   - **Search**: Works independently - search by card number unaffected
   - **Pagination**: Works with group filter - resets on group change
   - **Page Size**: Persists across group changes
   - **Dialogs**: No changes to existing add/edit dialogs

## Project Patterns Discovered

### 1. **API Proxy Pattern**
- Frontend routes requests through `/api/*` proxy routes
- Proxy routes extract credentials and forward to backend service
- Supports layered parameter passing (base URL → system name → specific filters)
- Query params are conditionally added based on availability

### 2. **React Query Integration**
- Custom hooks wrap `useQuery()` from `@tanstack/react-query`
- Query keys are arrays where later elements are dependencies for cache invalidation
- Including filter values in query keys is critical for proper caching
- `placeholderData` strategy preserves previous data during refetch (useful for pagination)

### 3. **State Management Strategy**
- Component state for UI filters (`selectedGroup`, `searchCardNumber`, etc.)
- Query-based state for data (`useSections`, `useCardGroups`)
- Effects coordinate transitions (page reset when group changes)
- No Redux/Context needed for this scope

### 4. **UI Component Library**
- Uses Radix UI primitives (Select, Dialog, etc.)
- Wrapped with custom styling (Tailwind + CVA variant system)
- Icons from Lucide React
- Form state management via React Hook Form

### 5. **Conditional Rendering**
- Feature-gapped when groups unavailable (disabled state, fallback message)
- X clear buttons appear only when filter active
- Filter state tracked in URL-independent state (no query string coupling)

## Testing Considerations

### Happy Path
1. Page loads → groups fetched via `useCardGroups`
2. User selects group → `selectedGroup` updates → data refetches with `group_name` param
3. User clicks X → `selectedGroup` resets → unfiltered data fetched
4. User changes pagination → works normally with current group filter applied

### Edge Cases
1. **No groups available**: Select shows fallback, clear button hidden
2. **Search + Group filter**: Search hits filtered subset (independent concerns)
3. **Network error fetching groups**: Error state displayed, filter unavailable
4. **Invalid token during group fetch**: Triggers auth flow (existing pattern)
5. **Group filter + pagination**: Page 0 reset ensures consistency

## Files Modified

| File | Changes |
|------|---------|
| `/app/api/sections/route.js` | Added `group_name` param extraction and forwarding |
| `/app/[lang]/dashboard/sections/apisSection.js` | Added `fetchCardGroups()`, `useCardGroups()`, updated `fetchAllSections()` and `useSections()` |
| `/app/[lang]/dashboard/gift-cards/page.js` | Added group filter UI, state, and integration with existing data flow |

## Future Enhancement Opportunities

1. **Multi-select groups**: Extend to filter by multiple groups simultaneously
2. **URL state persistence**: Encode selected group in URL query param for shareable filtered views
3. **Group count indicators**: Show card count per group in select options
4. **Advanced filters**: Combine group + status + date range filters
5. **Filter history**: Remember recently used group filters

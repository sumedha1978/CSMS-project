import { useEffect, useRef, useState, useMemo } from "react";
import { Box, Typography, TextField } from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ApartmentIcon from "@mui/icons-material/Apartment";
import EvStationIcon from "@mui/icons-material/EvStation";

import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";

import billingIntelligenceService from "../../../services/billingIntelligence/billingIntelligenceService";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import { isTodayDateRange } from "../../../utils/rangeUtils";

export default function HierarchyTree({
  startDate,
  endDate,
  onStateSelect,
  onCitySelect,
  onSiteSelect,
  onChargerSelect,
  onConnectorSelect,

  clearState,
  clearCity,
  clearSite,
  clearCharger,
}) {
  const [expandedItems, setExpandedItems] = useState([]);
  const [hierarchy, setHierarchy] = useState([]);
  const [search, setSearch] = useState("");
  const searchDebounceRef = useRef(null);
  const { wsHierarchyTree } = useGlobalWebSocket();

  const fetchHierarchyTree = async (searchText = "") => {
    try {
      const response = await billingIntelligenceService.getHierarchyTree({
        search: searchText,
      });

      if (response?.status) {
        const tree = response.data || [];
        setHierarchy(tree);

        if (searchText.trim()) {
          const expanded = [];
          const collectIds = (nodes) => {
            nodes.forEach((node) => {
              expanded.push(node.id);
              if (node.children?.length) {
                collectIds(node.children);
              }
            });
          };
          collectIds(tree);
          setExpandedItems(expanded);
        } else {
          setExpandedItems([]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHierarchyTree();
  }, [startDate, endDate]);

  const isLive = isTodayDateRange(startDate, endDate);
  const effectiveTree = useMemo(() => {
    // _envelopeSiteId is null for company-wide pushes, a number for site-scoped pushes.
    const isCompanyWide = wsHierarchyTree?._envelopeSiteId === null;
    if (!isLive || !wsHierarchyTree || !isCompanyWide || search) return hierarchy;
    const wsContent = Array.isArray(wsHierarchyTree) ? wsHierarchyTree : wsHierarchyTree.data;
    return Array.isArray(wsContent) ? wsContent : hierarchy;
  }, [hierarchy, wsHierarchyTree, isLive, search]);

  const isMatched = (text) =>
    search && text.toLowerCase().includes(search.toLowerCase());

  return (
    <Box
      sx={{
        bgcolor: "#fff",
        border: "1px solid #E5E7EB",
        borderRadius: 3,
        p: 1.25,

        width: "100%",
        minWidth: 0,

        height: 400, // Fixed height
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Typography fontWeight={700} mb={2}>
        Hierarchy
      </Typography>

      <TextField
        sx={{ mb: 1 }}
        size="small"
        fullWidth
        placeholder="Search hierarchy..."
        value={search}
        onChange={(e) => {
          const value = e.target.value;
          setSearch(value);
          clearTimeout(searchDebounceRef.current);
          searchDebounceRef.current = setTimeout(() => {
            fetchHierarchyTree(value);
          }, 350);
        }}
        InputProps={{
          startAdornment: <SearchIcon fontSize="small" />,
        }}
      />
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          pr: 1,
        }}
      >
        <SimpleTreeView
          expandedItems={expandedItems}
          slots={{
            expandIcon: ChevronRightIcon,
            collapseIcon: ExpandMoreIcon,
          }}
        >
          {effectiveTree.map((item) => (
            <TreeItem
              key={item.id}
              itemId={item.id}
              onClick={(e) => {
                e.stopPropagation();

                onStateSelect(item.name);

                setExpandedItems((prev) =>
                  prev.includes(item.id)
                    ? prev.filter((id) => id !== item.id)
                    : [...prev, item.id],
                );
              }}
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <LocationOnIcon fontSize="small" color="primary" />
                  <Typography
                    sx={{
                      bgcolor: isMatched(item.name) ? "#FFF59D" : "transparent",
                      fontWeight: isMatched(item.name) ? 700 : 400,
                      px: 0.5,
                      borderRadius: 1,
                    }}
                  >
                    {item.name}
                  </Typography>
                </Box>
              }
            >
              {(item.children ?? []).map((city) => (
                <TreeItem
                  key={city.id}
                  itemId={city.id}
                  onClick={(e) => {
                    e.stopPropagation();

                    onCitySelect(city.name);

                    setExpandedItems((prev) =>
                      prev.includes(city.id)
                        ? prev.filter((id) => id !== city.id)
                        : [...prev, city.id],
                    );
                  }}
                  label={
                    <Box display="flex" alignItems="center" gap={1}>
                      <LocationOnIcon fontSize="small" color="primary" />
                      <Typography
                        sx={{
                          bgcolor: isMatched(city.name)
                            ? "#FFF59D"
                            : "transparent",
                          fontWeight: isMatched(city.name) ? 700 : 400,
                          px: 0.5,
                          borderRadius: 1,
                        }}
                      >
                        {city.name}
                      </Typography>
                    </Box>
                  }
                >
                  {(city.children ?? []).map((site) => (
                      <TreeItem
                        key={site.id}
                        itemId={site.id}
                        onClick={(e) => {
                          e.stopPropagation();

                          const siteIdClean = site.siteId ?? (typeof site.id === "string" ? site.id.replace(/^site_/, "") : site.id);
                          onSiteSelect({
                            siteId: siteIdClean,
                            siteName: site.name,
                          });

                          setExpandedItems((prev) =>
                            prev.includes(site.id)
                              ? prev.filter((id) => id !== site.id)
                              : [...prev, site.id],
                          );
                        }}
                        label={
                          <Box display="flex" alignItems="center" gap={1}>
                            <ApartmentIcon fontSize="small" color="action" />
                            <Typography
                              sx={{
                                bgcolor: isMatched(site.name)
                                  ? "#FFF59D"
                                  : "transparent",
                                fontWeight: isMatched(site.name) ? 700 : 400,
                                px: 0.5,
                                borderRadius: 1,
                              }}
                            >
                              {site.name}
                            </Typography>
                          </Box>
                        }
                      >
                        {(site.children ?? []).map((charger) => (
                          <TreeItem
                            key={charger.id}
                            itemId={charger.id}
                            onClick={(e) => {
                              e.stopPropagation();

                              const chargerIdClean = String(charger.id).replace(/^charger_/, "");
                              onChargerSelect({
                                chargerId: chargerIdClean,
                                chargerName: charger.name,
                              });

                              setExpandedItems((prev) =>
                                prev.includes(charger.id)
                                  ? prev.filter((id) => id !== charger.id)
                                  : [...prev, charger.id],
                              );
                            }}
                            label={
                              <Box display="flex" alignItems="center" gap={1}>
                                <EvStationIcon
                                  fontSize="small"
                                  color="action"
                                />
                                <Typography
                                  fontSize={13}
                                  sx={{
                                    bgcolor: isMatched(charger.name)
                                      ? "#FFF59D"
                                      : "transparent",
                                    fontWeight: isMatched(charger.name)
                                      ? 700
                                      : 600,
                                    px: 0.5,
                                    borderRadius: 1,
                                  }}
                                >
                                  {charger.name}
                                </Typography>
                              </Box>
                            }
                          >
                            {(charger.children ?? []).map((connector) => (
                              <TreeItem
                                key={connector.id}
                                itemId={connector.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onConnectorSelect) {
                                    const connectorIdClean = String(connector.id).replace(/^connector_/, "");
                                    onConnectorSelect({
                                      connectorId: connectorIdClean,
                                      connectorName: connector.name,
                                    });
                                  }
                                }}
                                label={
                                  <Box
                                    display="flex"
                                    alignItems="center"
                                    gap={1}
                                    ml={2}
                                  >
                                    <Typography>🔌</Typography>
                                    <Typography
                                      sx={{
                                        bgcolor: isMatched(connector.name)
                                          ? "#FFF59D"
                                          : "transparent",
                                        fontWeight: isMatched(connector.name)
                                          ? 700
                                          : 400,
                                        px: 0.5,
                                        borderRadius: 1,
                                      }}
                                    >
                                      {connector.name}
                                    </Typography>
                                  </Box>
                                }
                              />
                            ))}
                          </TreeItem>
                        ))}
                      </TreeItem>
                    ))}
                </TreeItem>
              ))}
            </TreeItem>
          ))}
        </SimpleTreeView>
      </Box>
    </Box>
  );
}

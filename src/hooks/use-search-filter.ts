// https://medium.com/@didemsahin1789/build-powerful-search-filter-sort-implementation-in-react-native-ad1156e2ccd4

import { useMemo, useState } from 'react';
//import { useDebouncedValue } from './useDebouncedValue';

export interface FilterConfig<T> {
    key: keyof T;
    type: 'text' | 'select' | 'range' | 'boolean' | 'date';
    label: string;
    options?: string[] | { label: string; value: any }[];
}

export interface SortConfig<T> {
    key: keyof T;
    direction: 'asc' | 'desc';
    type?: 'string' | 'number' | 'date';
}

export function useSearchFilter<T extends Record<string, any>>(
    data: T[],
    searchKeys: (keyof T)[],
    filterConfigs: FilterConfig<T>[] = [],
) {

    // console.log("Im Filter")
    // console.log("\n " + data)

    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
    const [sortConfig, setSortConfig] = useState<SortConfig<T> | null>(null);

    //const debouncedQuery = useDebouncedValue(searchQuery, 300);

    const filteredData = useMemo(() => {
        let result = [...data];

        // Search
        if (searchQuery) {
            result = result.filter((item) =>
                searchKeys.some((key) =>
                    String(item[key] ?? '')
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()),
                ),
            );
        }

        // Filters
        //if(activeFilters.filterValue === null) return;
        Object.entries(activeFilters).forEach(([filterKey, filterValue]) => {
            if (filterValue === undefined || filterValue === null) return;
            const config = filterConfigs.find(
                (c) => String(c.key) === filterKey,
            );
            if (!config) return;

            result = result.filter((item) => {
                const value = item[config.key];
                if (config.type === 'select') return value === filterValue;
                if (config.type === 'text')
                    return String(value ?? '').includes(filterValue);
                return true;
            });
        });

        // Sort
        if (sortConfig) {
            result.sort((a, b) => {
                const valA = a[sortConfig.key];
                const valB = b[sortConfig.key];
                return sortConfig.direction === 'asc'
                    ? String(valA).localeCompare(String(valB))
                    : String(valB).localeCompare(String(valA));
            });
        }
        // console.log("return 1 des Filters")
        return result;
    }, [data, searchQuery, activeFilters, sortConfig]);

    // console.log("Ende des Filters" + filteredData)

    return {
        filteredData,
        searchQuery,
        setSearchQuery,
        activeFilters,
        setActiveFilters,
        sortConfig,
        setSortConfig,
    };
}

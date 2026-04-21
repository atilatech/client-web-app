import React, { useEffect, useRef } from 'react';
import { autocomplete, getAlgoliaResults } from '@algolia/autocomplete-js';
import '@algolia/autocomplete-theme-classic/dist/theme.css';
import { algoliaConfig } from '../algoliaConfig';
import algoliasearch from 'algoliasearch';

const searchClient = algoliasearch(algoliaConfig.appId, algoliaConfig.apiKey);

function ScholarshipSearch({ onSearch, initialValue = '' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const search = autocomplete({
      container: containerRef.current,
      placeholder: 'Search scholarships...',
      initialState: { query: initialValue },
      openOnFocus: true,
      getSources({ query }) {
        return [
          {
            sourceId: 'scholarships',
            getItems() {
              return getAlgoliaResults({
                searchClient,
                queries: [
                  {
                    indexName: algoliaConfig.indexName,
                    query,
                    params: {
                      hitsPerPage: 5,
                    },
                  },
                ],
              });
            },
            getItemInputValue({ item }) {
              return item.name || item.title || '';
            },
            onSelect({ item }) {
              if (onSearch) {
                onSearch(item.name || item.title || '');
              }
            },
            templates: {
              item({ item, components }) {
                return (
                  <div className="aa-ItemWrapper">
                    <div className="aa-ItemContent">
                      <div className="aa-ItemContentBody">
                        <div className="aa-ItemContentTitle">
                          <components.Highlight hit={item} attribute="name" />
                        </div>
                        {item.deadline && (
                          <div className="aa-ItemContentDescription">
                            Deadline: {item.deadline}
                          </div>
                        )}
                        {item.amount && (
                          <div className="aa-ItemContentDescription">
                            Amount: {item.amount}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              },
            },
          },
        ];
      },
    });

    return () => {
      search.destroy();
    };
  }, [initialValue, onSearch]);

  return <div ref={containerRef} className="scholarship-search" />;
}

export default ScholarshipSearch;

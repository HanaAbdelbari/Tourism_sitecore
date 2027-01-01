// Client-safe component map for App Router
import { NextjsContentSdkComponent } from '@sitecore-content-sdk/nextjs';


import { BYOCClientWrapper, FEaaSClientWrapper } from '@sitecore-content-sdk/nextjs';
import { Form } from '@sitecore-content-sdk/nextjs';

// end of built-in import section
import * as TripFinderBox from 'src/components/trip-finder/TripFinderBox';
import * as TourList from 'src/components/tour-list/TourList';
import * as TourCarousel from 'src/components/tour-carousel/TourCarousel';
import * as SimilarTours from 'src/components/similar-tours/SimilarTours';
import * as Price from 'src/components/shared/Price';
import * as PriceBox from 'src/components/price-box/PriceBox';
import * as Navigation from 'src/components/navigation/Navigation';
import * as ItineraryAccordion from 'src/components/itinerary/ItineraryAccordion';
import * as IncludesExcludes from 'src/components/includes-excludes/IncludesExcludes';
import * as Gallery from 'src/components/gallery/Gallery';
import * as DestinationGrid from 'src/components/destination-grid/DestinationGrid';
import * as ContentBlock from 'src/components/content-block/ContentBlock';
import * as ArticleTeaser from 'src/components/article-teaser/ArticleTeaser';

export const componentMap = new Map<string, NextjsContentSdkComponent>([
  ['BYOCWrapper', BYOCClientWrapper],
  ['FEaaSWrapper', FEaaSClientWrapper],
  ['Form', Form],
  ['TripFinderBox', { ...TripFinderBox }],
  ['TourList', { ...TourList }],
  ['TourCarousel', { ...TourCarousel }],
  ['SimilarTours', { ...SimilarTours }],
  ['Price', { ...Price }],
  ['PriceBox', { ...PriceBox }],
  ['Navigation', { ...Navigation }],
  ['ItineraryAccordion', { ...ItineraryAccordion }],
  ['IncludesExcludes', { ...IncludesExcludes }],
  ['Gallery', { ...Gallery }],
  ['DestinationGrid', { ...DestinationGrid }],
  ['ContentBlock', { ...ContentBlock }],
  ['ArticleTeaser', { ...ArticleTeaser }],
]);

export default componentMap;

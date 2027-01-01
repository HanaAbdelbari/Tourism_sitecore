// Below are built-in components that are available in the app, it's recommended to keep them as is
import { NextjsContentSdkComponent } from '@sitecore-content-sdk/nextjs';


import { BYOCServerWrapper, FEaaSServerWrapper } from '@sitecore-content-sdk/nextjs';
import { Form } from '@sitecore-content-sdk/nextjs';

// end of built-in import section
import * as TripFinderBox from 'src/components/trip-finder/TripFinderBox';
import * as TourCarousel from 'src/components/tour-carousel/TourCarousel';
import * as Title from 'src/components/title/Title';
import * as StructuredData from 'src/components/structured-data/StructuredData';
import * as SimilarTours from 'src/components/similar-tours/SimilarTours';
import * as Price from 'src/components/shared/Price';
import * as RowSplitter from 'src/components/row-splitter/RowSplitter';
import * as RichText from 'src/components/rich-text/RichText';
import * as Promo from 'src/components/promo/Promo';
import * as PriceBox from 'src/components/price-box/PriceBox';
import * as PartialDesignDynamicPlaceholder from 'src/components/partial-design-dynamic-placeholder/PartialDesignDynamicPlaceholder';
import * as PageContent from 'src/components/page-content/PageContent';
import * as Navigation from 'src/components/navigation/Navigation';
import * as LinkList from 'src/components/link-list/LinkList';
import * as ItineraryAccordion from 'src/components/itinerary/ItineraryAccordion';
import * as IncludesExcludes from 'src/components/includes-excludes/IncludesExcludes';
import * as Image from 'src/components/image/Image';
import * as Hero from 'src/components/hero/Hero';
import * as Gallery from 'src/components/gallery/Gallery';
import * as DestinationGrid from 'src/components/destination-grid/DestinationGrid';
import * as CtaBanner from 'src/components/cta-banner/CtaBanner';
import * as ContentBlock from 'src/components/content-block/ContentBlock';
import * as Container from 'src/components/container/Container';
import * as ColumnSplitter from 'src/components/column-splitter/ColumnSplitter';
import * as CardView from 'src/components/card/CardView';
import * as CardRendering from 'src/components/card/CardRendering';
import * as Card from 'src/components/card/Card';
import * as ArticleTeaser from 'src/components/article-teaser/ArticleTeaser';

export const componentMap = new Map<string, NextjsContentSdkComponent>([
  ['BYOCWrapper', BYOCServerWrapper],
  ['FEaaSWrapper', FEaaSServerWrapper],
  ['Form', { ...Form, componentType: 'client' }],
  ['TripFinderBox', { ...TripFinderBox, componentType: 'client' }],
  ['TourCarousel', { ...TourCarousel, componentType: 'client' }],
  ['Title', { ...Title }],
  ['StructuredData', { ...StructuredData }],
  ['SimilarTours', { ...SimilarTours, componentType: 'client' }],
  ['Price', { ...Price, componentType: 'client' }],
  ['RowSplitter', { ...RowSplitter }],
  ['RichText', { ...RichText }],
  ['Promo', { ...Promo }],
  ['PriceBox', { ...PriceBox, componentType: 'client' }],
  ['PartialDesignDynamicPlaceholder', { ...PartialDesignDynamicPlaceholder }],
  ['PageContent', { ...PageContent }],
  ['Navigation', { ...Navigation, componentType: 'client' }],
  ['LinkList', { ...LinkList }],
  ['ItineraryAccordion', { ...ItineraryAccordion, componentType: 'client' }],
  ['IncludesExcludes', { ...IncludesExcludes, componentType: 'client' }],
  ['Image', { ...Image }],
  ['Hero', { ...Hero }],
  ['Gallery', { ...Gallery, componentType: 'client' }],
  ['DestinationGrid', { ...DestinationGrid, componentType: 'client' }],
  ['CtaBanner', { ...CtaBanner }],
  ['ContentBlock', { ...ContentBlock, componentType: 'client' }],
  ['Container', { ...Container }],
  ['ColumnSplitter', { ...ColumnSplitter }],
  ['CardView', { ...CardView }],
  ['CardRendering', { ...CardRendering }],
  ['Card', { ...Card }],
  ['ArticleTeaser', { ...ArticleTeaser, componentType: 'client' }],
]);

export default componentMap;

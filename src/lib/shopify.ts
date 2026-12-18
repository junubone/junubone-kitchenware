import { queryOptions } from "@tanstack/react-query";
import { toast } from "sonner";

const SHOPIFY_API_VERSION = "2026-10";
const SHOPIFY_STORE_PERMANENT_DOMAIN = "junubone-kitchenware-0ex5b-vvapxzfp.myshopify.com";
const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
const SHOPIFY_STOREFRONT_TOKEN = "989ef033c2e7c86d4455c6d5e080cd10";

export interface Money {
  amount: string;
  currencyCode: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  price: Money;
  compareAtPrice: Money | null;
  availableForSale: boolean;
  selectedOptions: Array<{ name: string; value: string }>;
}

export interface ShopifyProduct {
  node: {
    id: string;
    title: string;
    description: string;
    handle: string;
    productType: string;
    tags: string[];
    priceRange: { minVariantPrice: Money };
    images: { edges: Array<{ node: { url: string; altText: string | null } }> };
    variants: { edges: Array<{ node: ProductVariant }> };
    options: Array<{ name: string; values: string[] }>;
  };
}

const PRODUCT_FIELDS = `
  fragment ProductFields on Product {
    id
    title
    description
    handle
    productType
    tags
    priceRange { minVariantPrice { amount currencyCode } }
    images(first: 5) { edges { node { url altText } } }
    variants(first: 10) {
      edges {
        node {
          id
          title
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
          availableForSale
          selectedOptions { name value }
        }
      }
    }
    options { name values }
  }
`;

const STOREFRONT_QUERY = `
  query GetProducts($first: Int!) {
    products(first: $first, sortKey: BEST_SELLING) {
      edges { node { ...ProductFields } }
    }
  }
  ${PRODUCT_FIELDS}
`;

const PRODUCT_QUERY = `
  query GetProduct($handle: String!) {
    product(handle: $handle) { ...ProductFields }
  }
  ${PRODUCT_FIELDS}
`;

interface StorefrontResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

export async function storefrontApiRequest<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<StorefrontResponse<T> | undefined> {
  const response = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (response.status === 402) {
    toast.error("Shopify payment required", {
      description: "The store needs an active Shopify billing plan before catalog access can continue.",
    });
    return undefined;
  }

  if (!response.ok) throw new Error(`Shopify request failed with status ${response.status}`);

  const data = (await response.json()) as StorefrontResponse<T>;
  if (data.errors?.length) {
    throw new Error(`Shopify error: ${data.errors.map((error) => error.message).join(", ")}`);
  }
  return data;
}

export function formatMoney(amount: string | number, currencyCode = "USD") {
  const value = typeof amount === "number" ? amount : Number.parseFloat(amount);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: 2,
  }).format(value);
}

export function getSavings(variant: ProductVariant) {
  if (!variant.compareAtPrice) return 0;
  return Math.max(0, Number.parseFloat(variant.compareAtPrice.amount) - Number.parseFloat(variant.price.amount));
}

export function getProductImage(product: ShopifyProduct) {
  return product.node.images.edges[0]?.node;
}

async function fetchProducts() {
  const response = await storefrontApiRequest<{ products: { edges: ShopifyProduct[] } }>(STOREFRONT_QUERY, {
    first: 24,
  });
  return response?.data?.products.edges ?? [];
}

async function fetchProduct(handle: string) {
  const response = await storefrontApiRequest<{ product: ShopifyProduct["node"] | null }>(PRODUCT_QUERY, {
    handle,
  });
  const product = response?.data?.product;
  return product ? { node: product } satisfies ShopifyProduct : null;
}

export const productsQueryOptions = queryOptions({
  queryKey: ["shopify-products"],
  queryFn: fetchProducts,
  staleTime: 60_000,
});

export const productQueryOptions = (handle: string) =>
  queryOptions({
    queryKey: ["shopify-product", handle],
    queryFn: () => fetchProduct(handle),
    staleTime: 60_000,
  });

export const CART_QUERY = `query cart($id: ID!) { cart(id: $id) { id totalQuantity } }`;

export const CART_CREATE_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_ADD_MUTATION = `
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_UPDATE_MUTATION = `
  mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { id }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_REMOVE_MUTATION = `
  mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { id }
      userErrors { field message }
    }
  }
`;

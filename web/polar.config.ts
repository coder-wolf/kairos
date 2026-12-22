import { defineConfig, usd } from '@polar-sh/config'

export default defineConfig({
  settings: {},
  meters: () => ({}),
  customFields: () => ({}),
  benefits: () => ({}),
  products: ({ product, fixed }) => ({
    kairos_monthly_subscription: product('Kairos - Monthly Subscription')
      .prices(
        fixed().amount(usd(6)),
      )
      .recurring('monthly'),
    kairos_yearly_subscription: product('Kairos - Yearly Subscription')
      .prices(
        fixed().amount(usd(60)),
      )
      .recurring('yearly'),
    linknest_pro: product('LinkNest Pro')
      .prices(
        fixed().amount(usd(2)),
      )
      .recurring('monthly'),
  }),
})

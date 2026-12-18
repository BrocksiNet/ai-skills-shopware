Shopware.Store.register({
    id: 'swagLoyaltyCampaign',

    state: () => ({
        campaign: null,
        isLoading: false,
    }),

    actions: {
        async load(campaignId) {
            this.isLoading = true;

            try {
                this.campaign = await Shopware.Service('repositoryFactory')
                    .create('swag_loyalty_campaign')
                    .get(campaignId, Shopware.Context.api);
            } finally {
                this.isLoading = false;
            }
        },

        async save() {
            await Shopware.Service('repositoryFactory')
                .create('swag_loyalty_campaign')
                .save(this.campaign, Shopware.Context.api);
            await this.load(this.campaign.id);
        },
    },
});

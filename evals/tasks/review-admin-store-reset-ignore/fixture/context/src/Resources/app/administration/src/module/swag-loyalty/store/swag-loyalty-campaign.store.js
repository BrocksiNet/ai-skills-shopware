Shopware.Store.register({
    id: 'swagLoyaltyCampaign',

    state: () => ({
        campaign: null,
        isLoading: false,
        loadError: null,
        requestedId: null,
    }),

    actions: {
        async load(campaignId) {
            this.requestedId = campaignId;
            this.isLoading = true;
            this.loadError = null;

            try {
                const campaign = await Shopware.Service('repositoryFactory')
                    .create('swag_loyalty_campaign')
                    .get(campaignId, Shopware.Context.api);

                // A newer load() started while this one was in flight; drop the stale result.
                if (this.requestedId === campaignId) {
                    this.campaign = campaign;
                }
            } catch (error) {
                if (this.requestedId === campaignId) {
                    this.loadError = error;
                }
            } finally {
                if (this.requestedId === campaignId) {
                    this.isLoading = false;
                }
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

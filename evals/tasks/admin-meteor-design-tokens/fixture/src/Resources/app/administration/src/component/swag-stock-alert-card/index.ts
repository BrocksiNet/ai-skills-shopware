import template from './swag-stock-alert-card.html.twig';
import './swag-stock-alert-card.scss';

export default Shopware.Component.wrapComponentConfig({
    template,

    props: {
        stock: {
            type: Number,
            required: true,
        },
        minStock: {
            type: Number,
            required: true,
        },
    },

    emits: ['reset-stock'],

    computed: {
        isOutOfStock(): boolean {
            return this.stock <= 0;
        },

        isLowStock(): boolean {
            return this.stock > 0 && this.stock < this.minStock;
        },
    },

    methods: {
        onResetStock(): void {
            this.$emit('reset-stock');
        },
    },
});

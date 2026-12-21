<script setup lang="ts">
import { ref } from 'vue';
import { MtButton, MtCard, MtSnackbar, MtTextField, useSnackbar } from '@shopware-ag/meteor-component-library';
import { saveSettings } from '../api/settings';

const apiKey = ref('');
const isSaving = ref(false);
const { addSnackbar } = useSnackbar();

async function onSave(): Promise<void> {
    isSaving.value = true;

    try {
        await saveSettings({ apiKey: apiKey.value });
        addSnackbar({ message: 'ERP settings saved', variant: 'positive' });
    } catch {
        addSnackbar({ message: 'Could not save the ERP settings', variant: 'critical' });
    } finally {
        isSaving.value = false;
    }
}
</script>

<template>
    <mt-card title="ERP connection">
        <mt-text-field v-model="apiKey" label="API key" />

        <mt-button variant="primary" :is-loading="isSaving" @click="onSave">
            Save
        </mt-button>
    </mt-card>

    <mt-snackbar />
</template>

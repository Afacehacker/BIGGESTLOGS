import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const SettingsContext = createContext();

const SETTINGS_CACHE_KEY = 'cachedSettings_v2';
const DEFAULT_SETTINGS = {
    bankName: 'Rubies Microfinance Bank',
    accountName: 'Afeez Salaudeen',
    accountNumber: '8025329616',
    telegramLink: 'https://t.me/+9FSF2EH8QvplY2Zk'
};

export const SettingsProvider = ({ children }) => {
    const [settings, setSettings] = useState(() => {
        try {
            const cached = localStorage.getItem(SETTINGS_CACHE_KEY);
            return cached ? { ...DEFAULT_SETTINGS, ...JSON.parse(cached) } : DEFAULT_SETTINGS;
        } catch {
            return DEFAULT_SETTINGS;
        }
    });
    const [settingsLoading, setSettingsLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { data } = await API.get('/settings');
                if (data) {
                    setSettings(data);
                    try {
                        localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(data));
                    } catch {
                        // Ignore storage errors
                    }
                }
            } catch (error) {
                console.error('Failed to fetch settings:', error);
            } finally {
                setSettingsLoading(false);
            }
        };

        fetchSettings();
    }, []);

    return (
        <SettingsContext.Provider value={{ settings, settingsLoading }}>
            {children}
        </SettingsContext.Provider>
    );
};

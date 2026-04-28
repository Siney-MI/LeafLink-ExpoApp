import * as React from 'react';
import { render } from '@testing-library/react-native';
import { ThemedText } from '../components/themed-text';

describe('ThemedText', () => {
    it('renders correctly with default props', () => {
        const { getByText } = render(<ThemedText>Hello Test</ThemedText>);
        expect(getByText('Hello Test')).toBeTruthy();
    });

    it('renders correctly with type="title"', () => {
        const { getByText } = render(
            <ThemedText type="title">Title Test</ThemedText>,
        );
        expect(getByText('Title Test')).toBeTruthy();
    });
});

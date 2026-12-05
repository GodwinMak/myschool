import React from 'react';
import { Modal, ScrollView, View } from 'react-native';
import { IconBtn, Text } from './ui';

/** Full-height slide-up modal with a title and close button. */
export function FormModal({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-background dark:bg-background-dark pt-12 px-4">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="font-bold text-lg text-main dark:text-main-dark">{title}</Text>
          <IconBtn name="close" onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      </View>
    </Modal>
  );
}

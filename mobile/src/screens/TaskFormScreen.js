import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import client from '../api/client';
import { COLORS, SPACING, ROUNDING } from '../theme';
import Input from '../components/Input';
import Button from '../components/Button';
import { Trash2, Save, X } from 'lucide-react-native';

const TaskFormScreen = ({ navigation, route }) => {
  const taskToEdit = route.params?.task;
  const isEditing = !!taskToEdit;

  const [title, setTitle] = useState(taskToEdit?.title || '');
  const [description, setDescription] = useState(taskToEdit?.description || '');
  const [category, setCategory] = useState(taskToEdit?.category || 'Personal');
  const [status, setStatus] = useState(taskToEdit?.status || 'Pending');
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const categories = ['Personal', 'Work', 'Urgent'];

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    setLoading(true);
    try {
      const data = { title, description, category, status };
      
      if (isEditing) {
        await client.put(`/tasks/${taskToEdit._id}`, data);
      } else {
        await client.post('/tasks', data);
      }
      
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.toString());
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleteLoading(true);
            try {
              await client.delete(`/tasks/${taskToEdit._id}`);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', error.toString());
            } finally {
              setDeleteLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <X color={COLORS.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditing ? 'Edit Task' : 'New Task'}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Input
          label="Task Title"
          placeholder="What needs to be done?"
          value={title}
          onChangeText={setTitle}
        />

        <Input
          label="Description (Optional)"
          placeholder="Add more details..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          style={{ height: 100, textAlignVertical: 'top' }}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryContainer}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryBtn,
                category === cat && styles.categoryBtnActive,
                category === cat && { borderColor: getCatColor(cat) }
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[
                styles.categoryText, 
                category === cat && { color: getCatColor(cat), fontWeight: '700' }
              ]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {isEditing && (
          <View style={styles.statusSection}>
            <Text style={styles.label}>Status</Text>
            <TouchableOpacity 
              style={[styles.statusToggle, status === 'Completed' && styles.statusToggleActive]}
              onPress={() => setStatus(status === 'Pending' ? 'Completed' : 'Pending')}
            >
              <Text style={[styles.statusToggleText, status === 'Completed' && { color: '#fff' }]}>
                {status === 'Completed' ? 'Completed' : 'Mark as Completed'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Button
          title={isEditing ? 'Update Task' : 'Create Task'}
          onPress={handleSave}
          loading={loading}
          style={styles.saveBtn}
        />

        {isEditing && (
          <Button
            title="Delete Task"
            onPress={handleDelete}
            loading={deleteLoading}
            variant="ghost"
            style={styles.deleteBtn}
          />
        )}
      </ScrollView>
    </View>
  );
};

const getCatColor = (cat) => {
  if (cat === 'Urgent') return COLORS.urgent;
  if (cat === 'Work') return COLORS.work;
  return COLORS.personal;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  content: {
    padding: SPACING.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  categoryContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.xl,
  },
  categoryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: ROUNDING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: SPACING.sm,
    backgroundColor: '#fff',
  },
  categoryBtnActive: {
    backgroundColor: '#fff',
    borderWidth: 2,
  },
  categoryText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  statusSection: {
    marginBottom: SPACING.xl,
  },
  statusToggle: {
    height: 48,
    borderRadius: ROUNDING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusToggleActive: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  statusToggleText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  saveBtn: {
    marginTop: SPACING.md,
  },
  deleteBtn: {
    marginTop: SPACING.md,
    color: COLORS.error,
  },
});

export default TaskFormScreen;

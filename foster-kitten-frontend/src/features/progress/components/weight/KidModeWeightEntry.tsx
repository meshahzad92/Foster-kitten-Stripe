import React, { useState, useEffect } from 'react';
import {
    Box,
    GridLegacy as Grid,
    Button,
    Paper,
    Typography,
    IconButton,
    Chip,
    Container,
    Stack,
    Fade,
    Zoom
} from '@mui/material';
import {
    SupervisorAccount as AdultModeIcon,
    Clear as ClearIcon,
    CheckCircle as SaveIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useKidMode } from '../../context/KidModeContext';
import { useWeightUnit } from '../../context/WeightUnitContext';
import { usePatients } from '../../hooks/common/usePatients';
import { useAuth } from '@/features/auth/context/AuthContext';
import { usePatientContext } from '@/features/patient/context/PatientContext';
import { weightService } from '@/api/services/weight/WeightService';
import blackCatIcon from '@/assets/images/black-cat-icon.svg';
import { abbreviateName } from '@/utils/formatting/nameAbbreviation';

const KidModeWeightEntry: React.FC = () => {
    const { toggleKidMode } = useKidMode();
    const { weightUnit } = useWeightUnit();
    const { currentUser } = useAuth();
    const { selectedPatientId: contextPatientId } = usePatientContext();
    const { patients } = usePatients(currentUser?.uid);
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [weightInput, setWeightInput] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    // Initialize with the patient from context when component mounts or context changes
    useEffect(() => {
        if (contextPatientId && !selectedPatientId) {
            setSelectedPatientId(contextPatientId.valueOf());
        }
    }, [contextPatientId]);

    // Fun colors for patient buttons with good contrast accessibility
    const colors = [
        { main: '#dc2626', hover: '#b91c1c', text: '#ffffff' }, // red - good contrast
        { main: '#2563eb', hover: '#1d4ed8', text: '#ffffff' }, // blue - good contrast
        { main: '#059669', hover: '#047857', text: '#ffffff' }, // green - good contrast
        { main: '#ca8a04', hover: '#a16207', text: '#ffffff' }, // yellow/amber - good contrast
        { main: '#7c3aed', hover: '#6d28d9', text: '#ffffff' }, // purple - good contrast
        { main: '#c2410c', hover: '#9a3412', text: '#ffffff' }, // orange - good contrast
        { main: '#db2777', hover: '#be185d', text: '#ffffff' }, // pink - good contrast
        { main: '#0d9488', hover: '#0f766e', text: '#ffffff' }, // teal - good contrast
    ];

    const handleNumberPress = (num: string) => {
        // Don't allow decimal for grams
        if (num === '.' && weightUnit === 'g') return;
        // Don't allow multiple decimals
        if (num === '.' && weightInput.includes('.')) return;
        // Limit input length
        if (weightInput.length < 6) {
            setWeightInput(prev => prev + num);
        }
    };

    const handleClear = () => {
        setWeightInput('');
    };

    const handleEnter = async () => {
        if (!selectedPatientId || !weightInput || parseFloat(weightInput) <= 0 || !currentUser?.uid) return;

        try {
            // Create the weight entry data for the UI format
            const now = new Date();
            const weightEntryData = {
                type: 'growth' as const,
                patientId: selectedPatientId,
                weight: parseFloat(weightInput),
                weightUnit: weightUnit,
                date: now.toISOString().split('T')[0],
                time: now.toISOString().split('T')[1].substring(0, 5),
                growthNotes: ''
            };

            // Call weightService.addEntry with the correct parameters
            const response = await weightService.addEntry(
                currentUser.uid, 
                selectedPatientId, 
                weightEntryData
            );

            // Check if the response was successful
            if (response.success) {
                // Show success animation
                setShowSuccess(true);
                setWeightInput('');
                
                setTimeout(() => {
                    setShowSuccess(false);
                }, 2000);
            } else {
                console.error('Error saving weight:', response.error);
            }
        } catch (error) {
            console.error('Error saving weight:', error);
        }
    };

    const selectedPatient = patients.find(p => p.id === selectedPatientId);

    return (
        <Box
            sx={{
                position: 'fixed',
                inset: 0,
                background: 'linear-gradient(to bottom right, #dbeafe, #ede9fe, #fce7f3)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
            }}
        >
            {/* Exit Kid Mode Button - positioned with safe area consideration */}
            <Button
                onClick={toggleKidMode}
                variant="contained"
                startIcon={<AdultModeIcon />}
                sx={{
                    position: 'fixed',
                    top: 16,
                    left: 16,
                    zIndex: 10,
                    bgcolor: '#4b5563',
                    color: 'white',
                    '&:hover': {
                        bgcolor: '#374151'
                    },
                    fontWeight: 500,
                    boxShadow: 3,
                    mt: 'env(safe-area-inset-top)'
                }}
            >
                Adult Mode
            </Button>

            {/* Main Content with safe area padding */}
            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    p: 2,
                    pb: 'env(safe-area-inset-bottom)',
                    overflowY: 'auto',
                    pt: 'calc(env(safe-area-inset-top) + 5rem)'
                }}
            >
                {/* Patient Selection */}
                <Box sx={{ flexShrink: 0, mb: 2 }}>
                    <Box sx={{ overflowX: 'auto', py: 1, px: 1 }}>
                        <Stack direction="row" spacing={2} sx={{ px: 1, py: 1 }}>
                            {patients.map((patient, index) => {
                                const colorIndex = index % colors.length;
                                const isSelected = selectedPatientId === patient.id;
                                const abbreviation = abbreviateName(patient.name);
                                return (
                                    <motion.div
                                        key={patient.id}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <Button
                                            onClick={() => setSelectedPatientId(patient.id)}
                                            variant="contained"
                                            sx={{
                                                flexShrink: 0,
                                                minWidth: 140,
                                                maxWidth: 200,
                                                height: 56,
                                                borderRadius: 28, // Makes it a capsule shape
                                                boxShadow: 3,
                                                bgcolor: colors[colorIndex].main,
                                                color: colors[colorIndex].text,
                                                textTransform: 'none',
                                                display: 'flex',
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                gap: 1,
                                                px: 3,
                                                '&:hover': {
                                                    bgcolor: colors[colorIndex].hover
                                                },
                                                ...(isSelected && {
                                                    outline: '4px solid white',
                                                    outlineOffset: '2px',
                                                    transform: 'scale(1.05)'
                                                })
                                            }}
                                        >
                                            <Typography
                                                variant="h6"
                                                sx={{
                                                    fontWeight: 'bold',
                                                    fontSize: '1.125rem',
                                                    lineHeight: 1.2,
                                                    color: colors[colorIndex].text,
                                                    textAlign: 'center',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                    maxWidth: '100%'
                                                }}
                                            >
                                                {patient.name}
                                            </Typography>
                                        </Button>
                                    </motion.div>
                                );
                            })}
                        </Stack>
                    </Box>
                </Box>

                {/* Weight Entry Interface */}
                {selectedPatientId && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Box
                            sx={{
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                px: 2,
                                maxWidth: 'lg',
                                mx: 'auto',
                                width: '100%'
                            }}
                        >
                            {/* Selected Kitten Display */}
                            <Box sx={{ textAlign: 'center', mb: 2, flexShrink: 0 }}>
                                <Stack
                                    direction={{ xs: 'column', sm: 'row' }}
                                    spacing={{ xs: 1, sm: 2 }}
                                    alignItems="center"
                                    justifyContent="center"
                                >
                                    <Typography
                                        variant="h4"
                                        sx={{
                                            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                                            fontWeight: 'bold',
                                            color: 'text.primary'
                                        }}
                                    >
                                        Weigh {selectedPatient?.name}!
                                    </Typography>
                                    <Box
                                        component="img"
                                        src={blackCatIcon}
                                        alt="cat"
                                        sx={{
                                            width: { xs: 80, sm: 96, md: 120 },
                                            height: { xs: 80, sm: 96, md: 120 }
                                        }}
                                    />
                                </Stack>
                            </Box>

                            {/* Weight Display */}
                            <Paper
                                elevation={8}
                                sx={{
                                    bgcolor: 'white',
                                    borderRadius: { xs: 4, sm: 6 },
                                    p: { xs: 2, sm: 3, md: 4 },
                                    mb: 2,
                                    width: '100%',
                                    maxWidth: 300
                                }}
                            >
                                <Typography
                                    variant="h2"
                                    sx={{
                                        fontSize: { xs: '2rem', sm: '2.5rem', md: '3.75rem' },
                                        fontWeight: 'bold',
                                        textAlign: 'center',
                                        color: 'text.primary',
                                        minHeight: { xs: 60, sm: 80 },
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    {weightInput || '0'} {weightUnit}
                                </Typography>
                            </Paper>

                            {/* Number Pad Container */}
                            <Box sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                {/* Number buttons grid */}
                            <Grid container spacing={{ xs: 2, sm: 3, md: 3 }} sx={{ 
                                width: '100%', 
                                maxWidth: { xs: 400, sm: 450, md: 500 }, 
                                mb: 3 
                            }}>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(num => (
                                    <Grid item xs={4} key={num}>
                                            <motion.div
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                            >
                                                <Button
                                                    onClick={() => handleNumberPress(num.toString())}
                                                    variant="contained"
                                                    sx={{
                                                        width: '100%',
                                                        height: { xs: 80, sm: 90, md: 100 },
                                                        bgcolor: 'white',
                                                        color: 'text.primary',
                                                        fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                                                        fontWeight: 'bold',
                                                        borderRadius: { xs: 3, sm: 4 },
                                                        boxShadow: 3,
                                                        '&:hover': {
                                                            bgcolor: '#f3f4f6'
                                                        },
                                                        minWidth: 0,
                                                        minHeight: 0
                                                    }}
                                                >
                                                    {num}
                                                </Button>
                                            </motion.div>
                                    </Grid>
                                ))}
                                
                                {weightUnit === 'oz' && (
                                    <Grid item xs={4}>
                                            <motion.div
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                            >
                                                <Button
                                                    onClick={() => handleNumberPress('.')}
                                                    variant="contained"
                                                    sx={{
                                                        width: '100%',
                                                        height: { xs: 80, sm: 90, md: 100 },
                                                        bgcolor: 'white',
                                                        color: 'text.primary',
                                                        fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                                                        fontWeight: 'bold',
                                                        borderRadius: { xs: 3, sm: 4 },
                                                        boxShadow: 3,
                                                        '&:hover': {
                                                            bgcolor: '#f3f4f6'
                                                        },
                                                        minWidth: 0,
                                                        minHeight: 0
                                                    }}
                                                >
                                                    .
                                                </Button>
                                            </motion.div>
                                    </Grid>
                                )}

                            </Grid>
                                
                                {/* Action buttons row */}
                                <Stack direction="row" spacing={2} sx={{ 
                                    width: '100%', 
                                    maxWidth: { xs: 400, sm: 450, md: 500 },
                                    mb: { xs: 3, sm: 4, md: 5 }
                                }}>
                                    <motion.div
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        style={{ flex: 1 }}
                                    >
                                        <Button
                                            onClick={handleClear}
                                            variant="contained"
                                            sx={{
                                                width: '100%',
                                                height: { xs: 60, sm: 70, md: 80 },
                                                bgcolor: '#f87171',
                                                color: 'white',
                                                fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' },
                                                fontWeight: 'bold',
                                                borderRadius: { xs: 3, sm: 4 },
                                                boxShadow: 3,
                                                '&:hover': {
                                                    bgcolor: '#ef4444'
                                                }
                                            }}
                                        >
                                            Clear
                                        </Button>
                                    </motion.div>
                                    
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        style={{ flex: 2 }}
                                    >
                                        <Button
                                            onClick={handleEnter}
                                            disabled={!weightInput || parseFloat(weightInput) <= 0}
                                            variant="contained"
                                            sx={{
                                                width: '100%',
                                                height: { xs: 60, sm: 70, md: 80 },
                                                fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' },
                                                fontWeight: 'bold',
                                                borderRadius: { xs: 3, sm: 4 },
                                                boxShadow: 3,
                                                bgcolor: weightInput && parseFloat(weightInput) > 0 ? '#4ade80' : '#d1d5db',
                                                color: weightInput && parseFloat(weightInput) > 0 ? 'white' : '#6b7280',
                                                '&:hover': {
                                                    bgcolor: weightInput && parseFloat(weightInput) > 0 ? '#22c55e' : '#d1d5db'
                                                },
                                                '&:disabled': {
                                                    bgcolor: '#d1d5db',
                                                    color: '#6b7280'
                                                }
                                            }}
                                        >
                                            Save Weight! 🎉
                                        </Button>
                                    </motion.div>
                                </Stack>
                            </Box>
                        </Box>
                    </motion.div>
                )}

                {/* Success Animation */}
                <AnimatePresence>
                    {showSuccess && (
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                        >
                            <Box
                                sx={{
                                    position: 'fixed',
                                    inset: 0,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    pointerEvents: 'none',
                                    zIndex: 50
                                }}
                            >
                                <Paper
                                    elevation={8}
                                    sx={{
                                        bgcolor: '#22c55e',
                                        color: 'white',
                                        borderRadius: 6,
                                        p: 6,
                                        textAlign: 'center'
                                    }}
                                >
                                    <Typography variant="h1" sx={{ fontSize: '4rem', mb: 2 }}>🎊</Typography>
                                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Great Job!</Typography>
                                    <Typography variant="h5" sx={{ mt: 1 }}>Weight Saved!</Typography>
                                </Paper>
                            </Box>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Box>
        </Box>
    );
};

export default KidModeWeightEntry;
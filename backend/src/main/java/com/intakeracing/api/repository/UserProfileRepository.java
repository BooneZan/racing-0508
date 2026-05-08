package com.intakeracing.api.repository;

import com.intakeracing.api.domain.UserProfileRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserProfileRepository extends JpaRepository<UserProfileRecord, String> {
}
